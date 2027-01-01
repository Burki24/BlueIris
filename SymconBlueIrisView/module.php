<?php

declare(strict_types=1);

require_once __DIR__ . '/../libs/helper/VisuToolkitHelper.php';

use Burki24\SymconModuleHelper\IPSViewHTMLPageHelper;
use Burki24\SymconModuleHelper\IPSViewStyleHelper;
use Burki24\SymconModuleHelper\ResponsiveVisualizationHelper;
use Burki24\SymconModuleHelper\VisualizationThemeConfigurationHelper;

if (!trait_exists(VisualizationThemeConfigurationHelper::class, false)) {
    require_once __DIR__ . '/../libs/helper/VisualizationThemeConfigurationHelper.php';
}
if (!trait_exists(IPSViewStyleHelper::class, false)) {
    require_once __DIR__ . '/../libs/helper/IPSViewStyleHelper.php';
}

if (!trait_exists(IPSViewHTMLPageHelper::class, false)) {
    require_once __DIR__ . '/../libs/helper/IPSViewHTMLPageHelper.php';
}
require_once __DIR__ . '/../libs/helper/ResponsiveVisualizationHelper.php';

class BlueIrisView extends IPSModuleStrict
{
    use \Burki24\SymconModuleHelper\VisuToolkitHelper;

    use IPSViewHTMLPageHelper;
    use ResponsiveVisualizationHelper;
    use VisualizationThemeConfigurationHelper;
    use IPSViewStyleHelper {
        IPSViewCustomStyle as private LocalIPSViewCustomStyle;
    }

    protected const VISU_TOOLKIT_DESIGN_OUTPUTS = ['tile', 'ipsview'];
    protected const VISU_TOOLKIT_SELECTION_OUTPUTS = ['tile', 'ipsview'];
    protected const VISU_TOOLKIT_ROLES = ['error'];
    protected const VISU_TOOLKIT_IPSVIEW_ROLES = ['error'];
    protected const VISU_TOOLKIT_BINDINGS = [
        'error'   => ['VisualizationThemeDangerColor', 'IPSViewStyleCriticalColor'],
        'violet'  => ['VisualizationThemeAccentColor', 'IPSViewStyleAccentColor'],
        'info'    => [],
        'ok'      => [],
        'warning' => [],
        'event'   => [],
        'task'    => [],
        'neutral' => [],
        'all'     => []
    ];

    protected const TILE_DESIGNER_AREAS = [
        'Text'       => [107, 130, 'Camera names, navigation and controls'],
        'Background' => [388, 52, 'Page and button background'],
        'Accent'     => [122, 67, 'Selected view and camera'],
        'Danger'     => [276, 94, 'Error messages above the camera list']
    ];

    protected const IPSVIEW_DESIGNER_AREAS = [
        'Text'           => [107, 130, 'Camera names, navigation and controls'],
        'ViewBackground' => [388, 52, 'Page and button background'],
        'Accent'         => [122, 67, 'Selected view and camera'],
        'Critical'       => [276, 94, 'Error messages above the camera list']
    ];

    private const SYSTEM = '{CDFC7E83-C425-E923-9B6F-ECB22F3DFCC9}';
    private const GATEWAY = '{E138AFDC-D1E0-B462-A5E5-AF24F57D4686}';
    private const CAMERA = '{5308D185-A3D2-42D0-B6CE-E9D3080CE184}';
    private const STREAM_LIFETIME = 90;

    public function Create(): void
    {
        parent::Create();
        $this->RegisterVisuToolkitProperties();
        $this->RegisterPropertyInteger('System', 0);
        $this->RegisterPropertyBoolean('EnableControls', false);
        $this->RegisterIPSViewHTMLPageProperties();
        $this->RegisterVisualizationThemeProperties();
        $this->RegisterIPSViewStyleProperties();
        $this->RegisterPropertyBoolean('UseIPSViewStyle', false);
        $this->RegisterAttributeString('ViewKey', '');
        $this->SetVisualizationType(1);
    }

    public function ApplyChanges(): void
    {
        parent::ApplyChanges();
        $this->RegisterIPSViewStyleMediaMessages();
        $system = $this->ReadPropertyInteger('System');
        foreach ($this->GetReferenceList() as $reference) {
            if ($reference !== $system && !in_array($reference, $this->VisuToolkitReferences(), true)) {
                $this->UnregisterReference($reference);
            }
        }
        if ($this->IsModule($system, self::SYSTEM)) {
            $this->RegisterReference($system);
        }
        $this->SetStatus($this->Gateway($system) > 0 ? 102 : 104);
        $this->ApplyVisuToolkit();

        if (!$this->IsIPSViewHTMLPageEnabled()) {
            if (method_exists($this, 'UnregisterHook')) {
                $this->UnregisterHook($this->Hook());
            }
            if ($this->ReadAttributeString('ViewKey') !== '') {
                $this->WriteAttributeString('ViewKey', '');
            }
            return;
        }

        if ($this->ReadAttributeString('ViewKey') === '') {
            $this->WriteAttributeString('ViewKey', bin2hex(random_bytes(32)));
        }
        $this->RegisterHook($this->Hook());
        $this->MaintainIPSViewHTMLVariable('IPSViewPage', $this->Translate('Blue Iris view'), 0, '', false);
        $html = $this->GetIPSViewHTML();
        if ($html !== '') {
            $this->UpdateIPSViewHTMLVariable('IPSViewPage', $html);
        }
    }

    public function GetConfigurationForm(): string
    {
        $form = json_decode(file_get_contents(__DIR__ . '/form.json'), true, 32, JSON_THROW_ON_ERROR);
        $this->InsertIPSViewHTMLPageFormItems(
            $form['elements'],
            description: $this->Translate('Creates a WebContent variable for the IPSView HTML box.')
        );
        $this->InsertVisualizationDesigners($form['elements'], $this->DesignerGuide(...));
        return json_encode($this->VisuToolkitForm($form), JSON_THROW_ON_ERROR);
    }

    /** Refresh the published page when its selected style media changes. */
    public function MessageSink(int $TimeStamp, int $SenderID, int $Message, array $Data): void
    {
        if ($this->HandleVisuToolkitMessage($SenderID, $Message)) {
            return;
        }
        if ($this->IsIPSViewHTMLPageEnabled() && $this->ReadPropertyBoolean('UseIPSViewStyle')
            && $this->IsIPSViewStyleMediaUpdate($SenderID, $Message)) {
            $this->UpdateIPSViewHTMLVariable('IPSViewPage', $this->GetIPSViewHTML());
        }
    }

    public function GetVisualizationTile(): string
    {
        return $this->VisuToolkitTileHTML($this->Render(false));
    }

    public function GetIPSViewHTML(): string
    {
        return $this->IsIPSViewHTMLPageEnabled() ? $this->Render(true) : '';
    }

    public function RequestAction(string $Ident, mixed $Value): void
    {
        if ($this->HandleIPSViewHTMLPageAction($Ident, $Value)) {
            return;
        }
        if ($Ident !== 'BlueIrisView' || !is_string($Value) || strlen($Value) > 2048) {
            throw new InvalidArgumentException($this->Translate('Unknown view action.'));
        }
        $request = json_decode($Value, true, 12, JSON_THROW_ON_ERROR);
        $response = $this->Dispatch(is_array($request) ? $request : [], false);
        $this->UpdateVisualizationValue(json_encode($response, JSON_THROW_ON_ERROR | JSON_INVALID_UTF8_SUBSTITUTE));
    }

    protected function VisualizationAssetDirectory(): string
    {
        return __DIR__ . '/visualization';
    }

    protected function ProcessHookData(): void
    {
        // IPSView HTML boxes can have an opaque origin. Access is gated by this
        // view's random key and does not rely on any client cookies.
        header('Access-Control-Allow-Origin: *');
        header('Cache-Control: no-store');
        header('X-Content-Type-Options: nosniff');
        header('Content-Type: application/json; charset=utf-8');
        if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
            http_response_code(405);
            return;
        }
        $key = $_POST['token'] ?? null;
        $stored = $this->ReadAttributeString('ViewKey');
        if (!$this->IsIPSViewHTMLPageEnabled() || $stored === '' || !is_string($key) || !hash_equals($stored, $key)) {
            http_response_code(403);
            return;
        }
        $payload = $_POST['request'] ?? null;
        if (!is_string($payload) || strlen($payload) > 2048) {
            http_response_code(400);
            return;
        }
        $request = json_decode($payload, true, 12);
        echo json_encode($this->Dispatch(is_array($request) ? $request : [], true), JSON_THROW_ON_ERROR | JSON_INVALID_UTF8_SUBSTITUTE);
    }

    protected function ReadStreamMedia(int $id): array
    {
        return IPS_GetMedia($id);
    }

    private function Render(bool $ipsView): string
    {
        $layout = $this->ResponsiveVisualizationLayoutOptions(!$ipsView);
        $styled = $ipsView && $this->ReadPropertyBoolean('UseIPSViewStyle');
        $css = $this->ResponsiveVisualizationCSS('#blueiris', 'blueiris', true);
        if ($styled) {
            $css .= $this->IPSViewStyleCSSVariables();
        } elseif (!$ipsView) {
            // Keep the original host colors and dark fallback for every unchanged role.
            foreach ($this->VisualizationThemeColorOverrides() as $token => $color) {
                $css .= ':root { ' . $token . ': ' . $color . '; }';
            }
        }
        // An explicit toolkit selection also works on the original camera layout.
        // Leave the legacy error-only link tied to the configured IPSView style.
        if ($ipsView && method_exists($this, 'VisuToolkitColors') && ($this->VisuToolkitColors(true) || (method_exists($this, 'VisuToolkitDesign') && $this->VisuToolkitDesign(true)))) {
            $css .= $this->VisuToolkitStatusCSS(true);
        }
        return $this->RenderVisualizationHTMLPage($ipsView, [
            'title'               => $this->Translate('Blue Iris view'),
            'visualizationTheme'  => $ipsView ? '' : $css,
            'ipsViewStyle'        => $ipsView ? $css : '',
            'rootFontSize'        => $styled ? $this->IPSViewStyleRootFontSize() : '100%',
            'runtime'             => $ipsView ? ['endpoint' => '/hook/' . $this->Hook(), 'token' => $this->ReadAttributeString('ViewKey')] : null,
            'translations'        => $this->IPSViewTranslationsFromLocale(),
            'options'             => $layout,
            'replacements'        => ['{{ORIGIN_SCRIPT}}' => $this->VisualizationHTTPOriginScript()]
        ]);
    }

    private function Hook(): string
    {
        return 'blueiris-view-' . $this->InstanceID;
    }

    private function Dispatch(array $request, bool $ipsView): array
    {
        $response = ['request' => is_string($request['request'] ?? null) ? $request['request'] : ''];
        $operation = $request['operation'] ?? '';
        $camera = is_int($request['camera'] ?? null) ? $request['camera'] : 0;
        $system = $this->ReadPropertyInteger('System');
        $gateway = $this->Gateway($system);
        if ($operation === 'status') {
            return $response + ['state' => $this->State($system, $gateway, $camera, $ipsView)];
        }
        if ($gateway === 0) {
            return $response + ['error' => 'Select a system instance with a connected Blue Iris gateway.'];
        }
        try {
            if ($operation === 'stream') {
                $media = $this->StreamMedia($camera, $gateway, false);
                if ($media === 0 || !function_exists('IPS_CreateTemporaryMediaStreamToken')) {
                    return $response + ['error' => 'No compatible live stream is configured.'];
                }
                $token = IPS_CreateTemporaryMediaStreamToken($media, self::STREAM_LIFETIME);
                if ($token === '') {
                    return $response + ['error' => 'Live stream could not be opened.'];
                }
                return $response + ['stream' => '/proxy/' . $media . '?authorization=' . rawurlencode(base64_encode('token:' . $token))];
            }
            if ($this->RunControl($operation, $system, $gateway, $camera, $request['value'] ?? null)) {
                return $response + ['state' => $this->State($system, $gateway, $camera, $ipsView), 'notice' => 'Command confirmed.'];
            }
        } catch (Throwable) {
            return $response + ['error' => 'Blue Iris did not confirm the command.'];
        }
        return $response + ['error' => 'This control is unavailable.'];
    }

    private function Gateway(int $system): int
    {
        if (!$this->IsModule($system, self::SYSTEM)) {
            return 0;
        }
        $gateway = IPS_GetInstance($system)['ConnectionID'];
        return $this->IsModule($gateway, self::GATEWAY) ? $gateway : 0;
    }

    private function IsModule(int $id, string $module): bool
    {
        return $id > 0 && IPS_InstanceExists($id) && IPS_GetInstance($id)['ModuleInfo']['ModuleID'] === $module;
    }

    private function CameraKind(int $id, int $gateway): string
    {
        if ($gateway === 0 || !$this->IsModule($id, self::CAMERA) || IPS_GetInstance($id)['ConnectionID'] !== $gateway) {
            return '';
        }
        $short = strtolower(trim(IPS_GetProperty($id, 'ShortName')));
        if ($short === 'index') {
            return 'all';
        }
        return $short === '' || str_starts_with($short, '@') ? '' : 'camera';
    }

    private function State(int $system, int $gateway, int $selected, bool $ipsView): array
    {
        if ($gateway === 0) {
            return ['ready' => false];
        }
        $controls = $this->ReadPropertyBoolean('EnableControls');
        $cameras = [];
        $all = 0;
        foreach (IPS_GetInstanceListByModuleID(self::CAMERA) as $id) {
            $kind = $this->CameraKind($id, $gateway);
            if ($kind === 'all') {
                if ($all === 0 || ($this->StreamMedia($all, $gateway, false) === 0 && $this->StreamMedia($id, $gateway, false) > 0)) {
                    $all = $id;
                }
            } elseif ($kind === 'camera') {
                $cameras[] = [
                    'id'        => $id,
                    'name'      => IPS_GetName($id),
                    'loss'      => $this->Value($id, 'isNoSignal'),
                    'on'        => $this->Value($id, 'isOnline'),
                    'enabled'   => $this->Value($id, 'isEnabled'),
                    'configure' => $controls && IPS_GetProperty($id, 'EnableCameraControl')
                ];
            }
        }
        usort($cameras, static fn (array $a, array $b): int => strnatcasecmp($a['name'], $b['name']) ?: $a['id'] <=> $b['id']);
        $profileEnabled = $controls && IPS_GetProperty($system, 'EnableProfileControl');
        $profile = $this->Value($system, 'Profile');
        $profiles = $profileEnabled ? SymconBlueIrisSystem_GetProfileNames($system) : [];
        $state = [
            'ready'       => true,
            'connected'   => IPS_GetInstance($gateway)['InstanceStatus'] === 102,
            'label'       => IPS_GetName($system),
            'last'        => $this->Value($system, 'LastSuccessfulConnection'),
            'noSignal'    => $this->Value($system, 'CamerasWithoutSignal'),
            'warnings'    => $this->Value($system, 'Warnings'),
            'storage'     => $this->Value($system, 'StorageStatus'),
            'profile'     => $profile,
            'profileName' => $this->Value($system, 'ProfileName'),
            'profileMode' => $this->Value($system, 'ProfileMode'),
            'profiles'    => $profiles,
            'all'         => $all,
            'cameras'     => $cameras,
            'detail'      => null
        ];
        // The switch can change while a client still displays the same cached alerts.
        if (method_exists($this, 'VisuToolkitSelectionColors') && $this->ReadPropertyBoolean($ipsView ? 'IPSViewAutoSelectionContrast' : 'TileAutoSelectionContrast')) {
            $state['autoClipContrast'] = true;
        }
        $selected = $selected === 0 ? $all : $selected;
        $kind = $this->CameraKind($selected, $gateway);
        if ($kind !== '') {
            $individual = $kind === 'camera';
            $disabled = $individual && $this->Value($selected, 'isEnabled') === false;
            $state['detail'] = [
                'id'          => $selected,
                'group'       => !$individual,
                'name'        => IPS_GetName($selected),
                'live'        => !$disabled && $this->StreamMedia($selected, $gateway, false) > 0,
                'native'      => $ipsView || $disabled ? 0 : $this->StreamMedia($selected, $gateway, true),
                'disabled'    => $disabled,
                'paused'      => $individual ? $this->Value($selected, 'isPaused') : null,
                'recording'   => $individual ? $this->Value($selected, 'isRecording') : null,
                'manual'      => $individual ? $this->Value($selected, 'isManRec') : null,
                'control'     => $individual && $controls && IPS_GetProperty($selected, 'EnableCameraControl'),
                'ptz'         => $individual && $controls && $this->CameraAllowsPTZ($selected),
                'snapshot'    => $individual && $controls,
                'alerts'      => $individual && IPS_GetProperty($selected, 'ShowRecentAlerts') ? (string) $this->Value($selected, 'RecentAlerts') : ''
            ];
        }
        return $state;
    }

    private function Value(int $parent, string $ident): mixed
    {
        $id = @IPS_GetObjectIDByIdent($ident, $parent);
        return $id && IPS_VariableExists($id) ? GetValue($id) : null;
    }

    private function CameraAllowsPTZ(int $camera): bool
    {
        return IPS_GetProperty($camera, 'PTZ') && IPS_GetProperty($camera, 'EnableCameraControl')
            && $this->Value($camera, 'isEnabled') !== false;
    }

    private function StreamMedia(int $camera, int $gateway, bool $native): int
    {
        if ($this->CameraKind($camera, $gateway) === '') {
            return 0;
        }
        foreach ($native ? ['Stream'] : ['MJPEG', 'Stream'] as $ident) {
            $id = @IPS_GetObjectIDByIdent($ident, $camera);
            if (!$id || !IPS_MediaExists($id)) {
                continue;
            }
            $media = $this->ReadStreamMedia($id);
            $protocol = strtolower((string) parse_url($media['MediaFile'] ?? '', PHP_URL_SCHEME));
            if (($media['MediaType'] ?? 0) === 3 && in_array($protocol, $native ? ['rtsp', 'rtsps'] : ['http', 'https'], true)) {
                return $id;
            }
        }
        return 0;
    }

    private function RunControl(mixed $action, int $system, int $gateway, int $camera, mixed $value): bool
    {
        if (!$this->ReadPropertyBoolean('EnableControls')) {
            return false;
        }
        if ($action === 'profile' && is_array($value)
            && is_int($value['mode'] ?? null) && in_array($value['mode'], [0, 1, 2], true)
            && is_int($value['profile'] ?? null) && $value['profile'] >= -1 && $value['profile'] <= 7
            && IPS_GetProperty($system, 'EnableProfileControl')) {
            return SymconBlueIrisSystem_SetProfileMode($system, $value['mode'], $value['profile']);
        }
        if ($this->CameraKind($camera, $gateway) !== 'camera') {
            return false;
        }
        if ($action === 'snapshot') {
            return SymconBlueIrisCam_RefreshSnapshot($camera);
        }
        if ($action === 'ptz' && $this->CameraAllowsPTZ($camera) && is_int($value)
            && (in_array($value, [0, 1, 2, 3, 5, 6], true) || ($value >= 101 && $value <= 120))) {
            if (!SymconBlueIrisCam_PTZOnce($camera, $value)) {
                throw new RuntimeException('Blue Iris did not confirm the command.');
            }
            return true;
        }
        if (!IPS_GetProperty($camera, 'EnableCameraControl')) {
            return false;
        }
        if ($action === 'pause') {
            return IPS_RequestAction($camera, 'Pause15Minutes', 1) !== false;
        }
        if ($action === 'record' && is_bool($value)) {
            return IPS_RequestAction($camera, 'isManRec', $value) !== false;
        }
        if ($action === 'cameraEnabled' && is_bool($value)) {
            SymconBlueIrisCam_SetCameraEnabled($camera, $value);
            return true;
        }
        return false;
    }

    /** Show a synthetic example without loading live content. */
    private function DesignerGuide(bool $ipsView, array $style): array
    {
        $drawing = <<<'SVG'
        <rect x="14" y="12" width="452" height="296" rx="12" fill="#233544"/>
        <rect x="30" y="31" width="113" height="40" rx="6" fill="#335b70" stroke="#73ccdf" stroke-width="3"/>
        <rect x="158" y="31" width="128" height="40" rx="6" fill="#233544" stroke="#98abbc" stroke-width="2"/>
        <path d="M46 51h69M177 51h87M42 130h75M42 178h55" stroke="#eff4fa" stroke-width="7"/>
        <rect x="148" y="114" width="294" height="144" rx="7" fill="#101418"/>
        <path d="M252 184l45-37 45 37v44h-90z" fill="#8da3b4"/><path d="M243 186l54-45 54 45" stroke="#bbceda" fill="none" stroke-width="7"/>
        <path d="M43 94h228" stroke="#f59a90" stroke-width="8"/>
        SVG;
        $guide = $this->VisualizationDesignerColorGuide(
            $ipsView,
            $style,
            'Camera view. The example shows a selected view and an error. Images, video and recordings keep their original colors.',
            $drawing,
            $ipsView ? static::IPSVIEW_DESIGNER_AREAS : static::TILE_DESIGNER_AREAS
        );
        if (method_exists($this, 'VisuToolkitColors')) {
            $uses = [
                'info'    => 'System information and stream startup',
                'ok'      => 'Connected cameras and confirmed commands',
                'warning' => 'Warnings, signal loss and paused cameras',
                'error'   => 'Errors and unavailable connections',
                'event'   => 'Recordings and recent alerts',
                'task'    => 'Pending commands',
                'neutral' => 'Disabled cameras and empty alert lists',
                'all'     => 'Overview of all cameras',
                'violet'  => 'Selected view and camera'
            ];
            foreach ($this->VisuToolkitColors($ipsView) as $key => $color) {
                if ($key === 'violet' && method_exists($this, 'VisuToolkitSelectionColors') && $this->VisuToolkitSelectionColors($ipsView)) {
                    continue;
                }
                $guide['items'][] = [
                    'type'    => 'Label',
                    'caption' => $this->VisuToolkitColorLabel($key) . ' · ' . $color . ' — ' . $this->Translate($uses[$key])
                ];
            }
        }
        return $guide;
    }

    /** Apply inherited roles before native colors and contrast are derived. */
    private function IPSViewCustomStyle(): array
    {
        return $this->VisuToolkitIPSViewStyle($this->LocalIPSViewCustomStyle());
    }

    /** Refresh stored output independently of the open tile and its interaction state. */
    private function RefreshVisuToolkitPages(bool $tile, bool $ipsView): void
    {
        if ($ipsView && $this->IsIPSViewHTMLPageEnabled()) {
            $this->UpdateIPSViewHTMLVariable('IPSViewPage', $this->GetIPSViewHTML());
        }
    }
}
