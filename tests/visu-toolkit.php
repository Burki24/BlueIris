<?php

declare(strict_types=1);

require_once (getenv('SYMCON_MODULE_CI_ROOT') ?: dirname(__DIR__, 2) . '/Symcon_ModuleCI') . '/php-tests/scripts/VisuToolkitCheck.php';
VisuToolkitCheck::colors(dirname(__DIR__));

final class TestVisuCore extends IPSModuleStrict
{
    public function Create(): void
    {
        parent::Create();
        $this->RegisterPropertyInteger('Visualization', 0);
    }

    public function ApplyChanges(): void
    {
        parent::ApplyChanges();
        $this->SetStatus(102);
    }
}

function WWXVT_GetColors(int $instanceID): string
{
    return json_encode($GLOBALS['testPalettes'][$instanceID], JSON_THROW_ON_ERROR);
}

function toolkitFields(array $items): array
{
    $fields = [];
    foreach ($items as $item) {
        if (isset($item['name'])) {
            $fields[$item['name']] = $item;
        }
        $fields += toolkitFields($item['items'] ?? []);
    }
    return $fields;
}

function checkToolkitColors(int $system, int $camera): void
{
    global $testPalettes;
    $moduleID = '{C0B877FD-7401-CC8A-068A-14DD88B619F5}';
    $viewID = '{9BF57697-A76D-484C-9727-EECE3860F2AA}';
    $registry = new ReflectionProperty(IPS\ModuleLoader::class, 'modules');
    $modules = $registry->getValue();
    $modules[$moduleID] = array_replace($modules[$viewID], [
        'Class' => TestVisuCore::class, 'ModuleID' => $moduleID, 'ModuleName' => 'Visu Core'
    ]);
    $tileModule = '{B5B875BB-9B76-45FD-4E67-2607E45B3AC4}';
    $modules[$tileModule] = array_replace($modules[$moduleID], ['ModuleID' => $tileModule, 'ModuleName' => 'Tile Visualization']);
    $registry->setValue(null, $modules);
    $visualization = IPS_CreateInstance($tileModule);
    IPS_ApplyChanges($visualization);
    $core = IPS_CreateInstance($moduleID);
    IPS_SetProperty($core, 'Visualization', $visualization);
    $second = IPS_CreateInstance($moduleID);
    IPS_SetProperty($second, 'Visualization', $visualization);
    IPS_ApplyChanges($core);
    IPS_ApplyChanges($second);
    $testPalettes[$core] = [
        'version' => 1,
        'roles'   => [
            'info'  => '#2468AC', 'ok' => '#228877', 'warning' => '#AB731C', 'error' => '#C53756',
            'event' => '#E98423', 'task' => '#202122', 'neutral' => '#909192', 'all' => '#554433'
        ],
        'palette' => ['violet' => '#894CC1']
    ];
    $testPalettes[$core]['design'] = ['accentColor' => '#00CDAB', 'onAccentColor' => '#FFFFFF', 'defaultCardColor' => '#FFFFFF', 'onDefaultCardColor' => '#000000'];
    $testPalettes[$second] = $testPalettes[$core];
    $testPalettes[$second]['palette']['violet'] = '#4050AA';

    $id = IPS_CreateInstance($viewID);
    $view = IPS\InstanceManager::getInstanceInterface($id);
    $cam = IPS\InstanceManager::getInstanceInterface($camera);
    $form = static fn ($module): array => toolkitFields(json_decode($module->GetConfigurationForm(), true, 64, JSON_THROW_ON_ERROR)['elements']);
    $tile = static fn (): string => $view->GetVisualizationTile();
    $ips = static fn (): string => value($id, 'IPSViewPage');
    $colors = static function (string $html): array
    {
        preg_match_all('/--visu-toolkit-([a-z]+):(#[0-9A-F]{6});/', $html, $matches);
        return array_combine($matches[1], $matches[2]);
    };
    IPS_SetProperty($id, 'System', $system);
    IPS_SetProperty($id, 'EnableIPSView', true);
    IPS_ApplyChanges($id);
    check([], $colors($tile() . $ips()), 'No implicit enrollment when Visu Core is installed');
    check(-1, IPS_GetProperty($id, 'VisuToolkitColorSource'), 'Legacy selector is the default');
    IPS_SetProperty($id, 'VisuToolkitInstance', $core);
    IPS_SetProperty($id, 'IPSViewVisuToolkitInstance', $core);
    IPS_SetProperty($id, 'UseIPSViewStyle', true);
    IPS_ApplyChanges($id);
    check(true, str_contains($tile(), '--symc-danger:#C53756;') && !$colors($tile()), 'Legacy error-only tile link');
    check(true, str_contains($ips(), '--ipsview-critical: #C53756;') && !$colors($ips()), 'Legacy error-only IPSView link');
    IPS_SetProperty($id, 'VisualizationThemeUseCustomColors', true);
    IPS_SetProperty($id, 'VisualizationThemeDangerColor', 0x112233);
    IPS_SetProperty($id, 'IPSViewStyleCriticalColor', 0x223344);
    IPS_ApplyChanges($id);
    check(false, str_contains($tile(), '--symc-danger:#C53756;'), 'Legacy local danger wins');
    check(true, str_contains($ips(), '--ipsview-critical: #223344;'), 'Legacy local IPSView color wins');

    IPS_SetProperty($id, 'VisuToolkitColorSource', $core);
    IPS_ApplyChanges($id);
    check($testPalettes[$core]['roles'] + $testPalettes[$core]['palette'], $colors($tile()), 'All tile roles');
    check([], $colors($ips()), 'Tile selection cannot enable IPSView');
    IPS_SetProperty($id, 'IPSViewVisuToolkitColorSource', $second);
    IPS_ApplyChanges($id);
    check($testPalettes[$second]['roles'] + $testPalettes[$second]['palette'], $colors($ips()), 'Independent IPSView palette');
    check(true, str_contains($ips(), '--ipsview-critical: #C53756;'), 'Styled IPSView derives its critical color from the selected core');
    VisuToolkitCheck::form(json_decode($view->GetConfigurationForm(), true, 512, JSON_THROW_ON_ERROR)['elements'], $core);
    $fields = $form($view);
    foreach (['VisualizationThemeDangerColor', 'VisualizationThemeAccentColor', 'IPSViewStyleAccentColor', 'IPSViewStyleCriticalColor'] as $name) {
        check(false, $fields[$name]['enabled'], 'Lock inherited selector ' . $name);
    }
    check(true, $fields['VisualizationThemeTextColor']['enabled'] ?? true, 'Keep local text available');
    check(true, in_array($system, IPS_GetReferenceList($id), true), 'Toolkit preserves the system reference');
    foreach (['VisuToolkitUseDesign', 'IPSViewVisuToolkitUseDesign'] as $setting) {
        IPS_SetProperty($id, $setting, true);
    }
    IPS_SetProperty($id, 'IPSViewAutoSelectionContrast', true);
    IPS_ApplyChanges($id);
    check(true, str_contains($tile(), '--visu-toolkit-design-accent:#00CDAB;'), 'Use the linked design for the tile');
    check(true, str_contains($ips(), '--visu-toolkit-selection-text:#000000;'), 'Correct IPSView independently');
    $clipContrast = static function () use ($view, $camera): array
    {
        $request = json_encode(['operation' => 'status', 'camera' => $camera], JSON_THROW_ON_ERROR);
        $view->RequestAction('BlueIrisView', $request);
        $tileState = $view->reply['state'];
        $ipsState = $view->RequestFromIPSView($request)['state'];
        return [$tileState['autoClipContrast'] ?? false, $ipsState['autoClipContrast'] ?? false];
    };
    check([false, true], $clipContrast(), 'Only IPSView corrects clip links');
    IPS_SetProperty($id, 'TileAutoSelectionContrast', true);
    IPS_SetProperty($id, 'IPSViewAutoSelectionContrast', false);
    IPS_ApplyChanges($id);
    check([true, false], $clipContrast(), 'Update link contrast independently on the next status request');
    IPS_SetProperty($id, 'VisuToolkitUseDesign', false);
    IPS_SetProperty($id, 'IPSViewVisuToolkitUseDesign', false);
    IPS_SetProperty($id, 'UseIPSViewStyle', false);
    IPS_ApplyChanges($id);
    check('#4050AA', $colors($ips())['violet'], 'Explicit color selection on the original camera layout');
    check(false, str_contains($ips(), '--ipsview-role-view-background:'), 'Toolkit does not enable custom typography or layout');

    $oldPage = $ips();
    $testPalettes[$core]['roles']['error'] = 'invalid';
    $view->MessageSink(time(), $core, IM_CHANGESETTINGS, []);
    check('visu-toolkit-status', $view->reply['type'], 'Native palette update stays separate from camera requests');
    check(false, isset($view->reply['colors']['--visu-toolkit-error']), 'Invalid color is discarded');
    check(true, $form($view)['VisualizationThemeDangerColor']['enabled'], 'Missing color unlocks the original field');
    check(true, $oldPage === $ips(), 'Tile updates do not replace the independently configured IPSView page');
    $testPalettes[$second]['roles']['task'] = '#112244';
    $view->MessageSink(time(), $second, IM_CHANGESETTINGS, []);
    check('#112244', $colors($ips())['task'], 'The stored page refreshes even on the original layout');
    IPS_SetProperty($id, 'UseIPSViewStyle', true);
    IPS_SetProperty($id, 'IPSViewStyleSource', 2);
    IPS_ApplyChanges($id);
    check([], $colors($ips()), 'Leave presets untouched');
    IPS_SetProperty($id, 'IPSViewStyleSource', 0);
    IPS_ApplyChanges($id);
    $view->MessageSink(time(), $second, OM_UNREGISTER, []);
    check([], $colors($ips()), 'Removed source clears the stored palette');
    check(true, str_contains($ips(), '--ipsview-critical: #223344;'), 'Restore local critical color');
    IPS_SetProperty($id, 'VisuToolkitColorSource', 0);
    IPS_SetProperty($id, 'IPSViewVisuToolkitColorSource', 0);
    IPS_ApplyChanges($id);
    check([], $colors($tile() . $ips()), 'Switch off both automatic sources');
    check(0x112233, IPS_GetProperty($id, 'VisualizationThemeDangerColor'), 'Local colors are not overwritten');
    check([$system], array_values(IPS_GetReferenceList($id)), 'Unsubscribe only from toolkit instances');

    $original = value($camera, 'RecentAlerts');
    check(true, str_contains($original, '<article'), 'Existing camera alerts available');
    IPS_SetProperty($camera, 'VisuToolkitColorSource', $core);
    IPS_ApplyChanges($camera);
    $html = value($camera, 'RecentAlerts');
    check(true, str_contains($html, ' strong{color:#E98423}') && str_contains($html, ' a{color:#894CC1}'), 'Alarm time and clip inherit their roles');
    VisuToolkitCheck::form(json_decode($cam->GetConfigurationForm(), true, 512, JSON_THROW_ON_ERROR)['elements'], $core, false);
    $fields = $form($cam);
    check(false, isset($fields['IPSViewVisuToolkitDesignSelection']), 'Single HTML box has only one source');
    check(false, $fields['VisualizationThemeHeadingColor']['enabled'], 'Lock inherited alarm time');
    check(false, $fields['VisualizationThemeAccentColor']['enabled'], 'Lock inherited clip link');
    // A cached 3.33 wrapper must be replaced on the first update, without polling.
    SetValue(IPS_GetObjectIDByIdent('RecentAlerts', $camera), '<div id="blueiris-alerts-' . $camera . '"><style></style>' . $original . '</div>');
    IPS_SetProperty($camera, 'VisuToolkitUseDesign', true);
    IPS_ApplyChanges($camera);
    $styled = value($camera, 'RecentAlerts');
    check(1, substr_count($styled, '<div id="blueiris-alerts-'), 'Replace the legacy wrapper');
    check(true, str_contains($styled, ' a{color:#00CDAB}') && str_contains($styled, ':active{background-color:#00CDAB;color:#FFFFFF}'), 'Preserve the design without correction');
    IPS_SetProperty($camera, 'TileAutoSelectionContrast', true);
    IPS_ApplyChanges($camera);
    check(true, str_contains(value($camera, 'RecentAlerts'), ':active{background-color:#00CDAB;color:#000000}'), 'Correct the focused alert link');
    $corrected = value($camera, 'RecentAlerts');
    check(true, str_contains($corrected, ' a{color:#000000}'), 'Correct normal links against the white card');
    foreach (['color' => '#000000', 'background' => '#FFFFFF', 'focus' => '#00CDAB', 'text' => '#000000'] as $name => $hex) {
        check(true, str_contains($corrected, 'data-clip-' . $name . '="' . $hex . '"'), 'Share only the resolved clip color ' . $name);
    }
    check(true, str_contains($corrected, $original), 'Keep cached articles, thumbnails and links intact');
    foreach ([['#001122', '#FFFFFF', '#001122'], ['#111111', '#000000', '#FFFFFF'], ['#767676', '#FFFFFF', '#767676'], ['#777777', '#FFFFFF', '#000000']] as [$accent, $card, $expected]) {
        $testPalettes[$core]['design']['accentColor'] = $accent;
        $testPalettes[$core]['design']['defaultCardColor'] = $card;
        $cam->MessageSink(time(), $core, IM_CHANGESETTINGS, []);
        $restyled = value($camera, 'RecentAlerts');
        check(true, str_contains($restyled, ' a{color:' . $expected . '}'), 'Check normal link contrast for ' . $accent);
        check(1, substr_count($restyled, 'data-clip-color='), 'Palette changes replace link metadata');
    }
    IPS_SetProperty($camera, 'VisuToolkitUseDesign', false);
    IPS_ApplyChanges($camera);
    check($html, value($camera, 'RecentAlerts'), 'Palette-only mode removes all design overrides');
    $testPalettes[$core]['roles']['event'] = '#1177DD';
    $cam->MessageSink(time(), $core, IM_CHANGESETTINGS, []);
    check(true, str_contains(value($camera, 'RecentAlerts'), ' strong{color:#1177DD}'), 'Restyle cached alerts without polling');
    $cam->MessageSink(time(), $core, OM_UNREGISTER, []);
    check(true, $original === value($camera, 'RecentAlerts'), 'Exact alert markup restored after removal');
    IPS_ApplyChanges($camera);
    $cam->ReceiveData(BlueIris\DataMessage::encode(BlueIris\DataMessage::CAMERA_UPDATE, [
        'cmd' => 'RecentAlerts', 'sname' => IPS_GetProperty($camera, 'ShortName'), 'payload' => []
    ]));
    $empty = value($camera, 'RecentAlerts');
    check(true, str_contains($empty, ' p{color:#909192}') && str_contains($empty, '<p>'), 'Neutral marker for an empty list');
    IPS_SetProperty($camera, 'VisuToolkitColorSource', 0);
    IPS_ApplyChanges($camera);
}
