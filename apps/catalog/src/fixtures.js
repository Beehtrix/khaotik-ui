import ScreenplayEditor from '@khaos-machine/khaotik-ui/components/svelte/ScreenplayEditor.svelte'
import ScreenplayActions from '@khaos-machine/khaotik-ui/components/svelte/ScreenplayActions.svelte'
import PictureTimingReview from '@khaos-machine/khaotik-ui/components/svelte/PictureTimingReview.svelte'
import ComposerExportDialog from '@khaos-machine/khaotik-ui/components/svelte/ComposerExportDialog.svelte'
import ObjectAppearanceWorkbench from '@khaos-machine/khaotik-ui/components/svelte/ObjectAppearanceWorkbench.svelte'
import PlaceAppearanceWorkbench from '@khaos-machine/khaotik-ui/components/svelte/PlaceAppearanceWorkbench.svelte'
import CharacterAppearanceWorkbench from '@khaos-machine/khaotik-ui/components/svelte/CharacterAppearanceWorkbench.svelte'
import VoiceDesignTraits from '@khaos-machine/khaotik-ui/components/svelte/VoiceDesignTraits.svelte'
import SceneShotPlanner from '@khaos-machine/khaotik-ui/components/svelte/SceneShotPlanner.svelte'
import ShotPreview from '@khaos-machine/khaotik-ui/components/svelte/ShotPreview.svelte'
import ShotInspector from '@khaos-machine/khaotik-ui/components/svelte/ShotInspector.svelte'
import StoryAtlasToolbar from '@khaos-machine/khaotik-ui/components/svelte/StoryAtlasToolbar.svelte'
import StoryAtlasRelationship from '@khaos-machine/khaotik-ui/components/svelte/StoryAtlasRelationship.svelte'
import StoryAtlas from '@khaos-machine/khaotik-ui/components/svelte/StoryAtlas.svelte'
// Drawn by StoryAtlas, whose fixture `plays` it; check-catalog requires the import.
import StoryAtlasCanvas from '@khaos-machine/khaotik-ui/components/svelte/StoryAtlasCanvas.svelte'
import engineAtlas from './data/engine-v0/atlas.json'
import { version as libraryVersion } from '../../../package.json'
import VoiceBrowser from '@khaos-machine/khaotik-ui/components/svelte/VoiceBrowser.svelte'
import CastBar from '@khaos-machine/khaotik-ui/components/svelte/CastBar.svelte'
import CastTable from '@khaos-machine/khaotik-ui/components/svelte/CastTable.svelte'
import VoiceProfile from '@khaos-machine/khaotik-ui/components/svelte/VoiceProfile.svelte'
import CastingSummary from '@khaos-machine/khaotik-ui/components/svelte/CastingSummary.svelte'
import PlayToggle from '@khaos-machine/khaotik-ui/components/svelte/PlayToggle.svelte'
import TransportStrip from '@khaos-machine/khaotik-ui/components/svelte/TransportStrip.svelte'
import FacetMenu from '@khaos-machine/khaotik-ui/components/svelte/FacetMenu.svelte'
import CastWorkspaceFixture from './components/cast/CastWorkspaceFixture.svelte'
import PerformTakesFixture from './components/perform/PerformTakesFixture.svelte'
import Menu from '@khaos-machine/khaotik-ui/components/svelte/Menu.svelte'
import SegmentedControl from '@khaos-machine/khaotik-ui/components/svelte/SegmentedControl.svelte'
import StatusPill from '@khaos-machine/khaotik-ui/components/svelte/StatusPill.svelte'
import Color from './components/brand/Color.svelte'
import Type from './components/brand/Type.svelte'
import Shape from './components/brand/Shape.svelte'
import Layout from './components/brand/Layout.svelte'
import Tokens from './components/brand/Tokens.svelte'
import IconSheet from './components/foundation/IconSheet.svelte'
import { weights as iconWeights } from './icon-inventory.js'
import MetricCard from '@khaos-machine/khaotik-ui/components/svelte/MetricCard.svelte'
import ProjectCard from '@khaos-machine/khaotik-ui/components/svelte/ProjectCard.svelte'
import AudioPlayback from '@khaos-machine/khaotik-ui/components/svelte/AudioPlayback.svelte'
import Waveform from '@khaos-machine/khaotik-ui/components/svelte/Waveform.svelte'
import SpeechControls from '@khaos-machine/khaotik-ui/components/svelte/SpeechControls.svelte'
import SpeakerPicker from '@khaos-machine/khaotik-ui/components/svelte/SpeakerPicker.svelte'
import LanguagePicker from '@khaos-machine/khaotik-ui/components/svelte/LanguagePicker.svelte'
import VoiceClonePanel from '@khaos-machine/khaotik-ui/components/svelte/VoiceClonePanel.svelte'
import VoiceDesignPanel from '@khaos-machine/khaotik-ui/components/svelte/VoiceDesignPanel.svelte'
import DialogueComposer from '@khaos-machine/khaotik-ui/components/svelte/DialogueComposer.svelte'
import VoiceStudio from '@khaos-machine/khaotik-ui/components/svelte/VoiceStudio.svelte'
import LabeledPill from '@khaos-machine/khaotik-ui/components/svelte/LabeledPill.svelte'
import MetaStrip from '@khaos-machine/khaotik-ui/components/svelte/MetaStrip.svelte'
import EditableField from '@khaos-machine/khaotik-ui/components/svelte/EditableField.svelte'
import SelectableRow from '@khaos-machine/khaotik-ui/components/svelte/SelectableRow.svelte'
import EmptyState from '@khaos-machine/khaotik-ui/components/svelte/EmptyState.svelte'
import SectionHeader from '@khaos-machine/khaotik-ui/components/svelte/SectionHeader.svelte'
import KhaosLogo from '@khaos-machine/khaotik-ui/components/svelte/KhaosLogo.svelte'
// Rendered by IconSheet, whose fixture `plays` it; check-catalog requires the import.
import Icon from '@khaos-machine/khaotik-ui/components/svelte/Icon.svelte'
import Gallery from '@khaos-machine/khaotik-ui/components/svelte/Gallery.svelte'
import LabeledField from '@khaos-machine/khaotik-ui/components/svelte/LabeledField.svelte'
import Portrait from '@khaos-machine/khaotik-ui/components/svelte/Portrait.svelte'
import ProviderBadge from '@khaos-machine/khaotik-ui/components/svelte/ProviderBadge.svelte'
import ProviderMark from '@khaos-machine/khaotik-ui/components/svelte/ProviderMark.svelte'
import ProviderSheet from './components/foundation/ProviderSheet.svelte'
import Button from '@khaos-machine/khaotik-ui/components/svelte/Button.svelte'
import FilterField from '@khaos-machine/khaotik-ui/components/svelte/FilterField.svelte'
import TextField from '@khaos-machine/khaotik-ui/components/svelte/TextField.svelte'
import DateField from '@khaos-machine/khaotik-ui/components/svelte/DateField.svelte'
import TextAreaField from '@khaos-machine/khaotik-ui/components/svelte/TextAreaField.svelte'
import Avatar from '@khaos-machine/khaotik-ui/components/svelte/Avatar.svelte'
import AccountMenu from '@khaos-machine/khaotik-ui/components/svelte/AccountMenu.svelte'
import Drawer from '@khaos-machine/khaotik-ui/components/svelte/Drawer.svelte'
import FilePicker from '@khaos-machine/khaotik-ui/components/svelte/FilePicker.svelte'
import FormSheet from '@khaos-machine/khaotik-ui/components/svelte/FormSheet.svelte'
import Toasts from '@khaos-machine/khaotik-ui/components/svelte/Toasts.svelte'
import PasswordField from '@khaos-machine/khaotik-ui/components/svelte/PasswordField.svelte'
import CodeField from '@khaos-machine/khaotik-ui/components/svelte/CodeField.svelte'
import FormStack from '@khaos-machine/khaotik-ui/components/svelte/FormStack.svelte'
import StoryPlayer from '@khaos-machine/khaotik-ui/components/svelte/StoryPlayer.svelte'
import Player from '@khaos-machine/khaotik-ui/components/svelte/Player.svelte'
import Composer from '@khaos-machine/khaotik-ui/components/svelte/Composer.svelte'
import StoryPlayback from '@khaos-machine/khaotik-ui/components/svelte/StoryPlayback.svelte'
import storyPlaybackData from './data/story-playback.json'
import { buildTimeline } from '@khaos-machine/khaotik-ui/components/svelte/lib/timeline.js'
import Settings from '@khaos-machine/khaotik-ui/components/svelte/Settings.svelte'
import SettingsWindow from '@khaos-machine/khaotik-ui/components/svelte/SettingsWindow.svelte'
import ProjectSettings from '@khaos-machine/khaotik-ui/components/svelte/ProjectSettings.svelte'
import Toggle from '@khaos-machine/khaotik-ui/components/svelte/Toggle.svelte'
import ConfirmDialog from '@khaos-machine/khaotik-ui/components/svelte/ConfirmDialog.svelte'
import OutcomeBanner from '@khaos-machine/khaotik-ui/components/svelte/OutcomeBanner.svelte'
import ServiceStatusList from '@khaos-machine/khaotik-ui/components/svelte/ServiceStatusList.svelte'
import InstallList from '@khaos-machine/khaotik-ui/components/svelte/InstallList.svelte'
import SoundStudio from '@khaos-machine/khaotik-ui/components/svelte/SoundStudio.svelte'
import VoicePresetPanel from '@khaos-machine/khaotik-ui/components/svelte/VoicePresetPanel.svelte'
import SceneReadStatus from '@khaos-machine/khaotik-ui/components/svelte/SceneReadStatus.svelte'
import TakeList from '@khaos-machine/khaotik-ui/components/svelte/TakeList.svelte'
import TakeStack from '@khaos-machine/khaotik-ui/components/svelte/TakeStack.svelte'
import InstallScript from '@khaos-machine/khaotik-ui/components/svelte/InstallScript.svelte'
import SetupProgress from '@khaos-machine/khaotik-ui/components/svelte/SetupProgress.svelte'
import ResourceCatalog from '@khaos-machine/khaotik-ui/components/svelte/ResourceCatalog.svelte'
import BarChart from '@khaos-machine/khaotik-ui/components/svelte/BarChart.svelte'
import MeasureTable from '@khaos-machine/khaotik-ui/components/svelte/MeasureTable.svelte'
import TimeChart from '@khaos-machine/khaotik-ui/components/svelte/TimeChart.svelte'
import Composed from '@khaos-machine/khaotik-ui/components/svelte/Composed.svelte'
import Dock from '@khaos-machine/khaotik-ui/components/svelte/Dock.svelte'
import WelcomeWindow from '@khaos-machine/khaotik-ui/components/svelte/WelcomeWindow.svelte'
import LauncherWindow from '@khaos-machine/khaotik-ui/components/svelte/LauncherWindow.svelte'
import EngineDetails from '@khaos-machine/khaotik-ui/components/svelte/EngineDetails.svelte'
import Checkbox from '@khaos-machine/khaotik-ui/components/svelte/Checkbox.svelte'
import RadioChoiceList from '@khaos-machine/khaotik-ui/components/svelte/RadioChoiceList.svelte'
import EventLog from '@khaos-machine/khaotik-ui/components/svelte/EventLog.svelte'
import RenderStrip from '@khaos-machine/khaotik-ui/components/svelte/RenderStrip.svelte'
import Sheet from '@khaos-machine/khaotik-ui/components/svelte/Sheet.svelte'
import Popover from '@khaos-machine/khaotik-ui/components/svelte/Popover.svelte'
import StatusBar from '@khaos-machine/khaotik-ui/components/svelte/StatusBar.svelte'
import CommandPalette from '@khaos-machine/khaotik-ui/components/svelte/CommandPalette.svelte'
import ScrubNumber from '@khaos-machine/khaotik-ui/components/svelte/ScrubNumber.svelte'
import ScreenplayText from '@khaos-machine/khaotik-ui/components/svelte/ScreenplayText.svelte'
import TokenField from '@khaos-machine/khaotik-ui/components/svelte/TokenField.svelte'
import RenderMark from '@khaos-machine/khaotik-ui/components/svelte/RenderMark.svelte'
import InspectorSection from '@khaos-machine/khaotik-ui/components/svelte/InspectorSection.svelte'
import PropertyRow from '@khaos-machine/khaotik-ui/components/svelte/PropertyRow.svelte'
import DataTable from '@khaos-machine/khaotik-ui/components/svelte/DataTable.svelte'
import Toolbar from '@khaos-machine/khaotik-ui/components/svelte/Toolbar.svelte'
import CommandMenu from '@khaos-machine/khaotik-ui/components/svelte/CommandMenu.svelte'
import SourceList from '@khaos-machine/khaotik-ui/components/svelte/SourceList.svelte'
import WorkspaceSwitcher from '@khaos-machine/khaotik-ui/components/svelte/WorkspaceSwitcher.svelte'
// The documents it renders live in their own module, and deliberately: a
// document literal here carries nested braces that check-taxonomy's regexes
// cannot cross. See that module's header.
import { composedExamples } from './editor/demo-document.js'

// Real KSPD data (BROKEN IN 4 PLACES), vendored into the catalog so lists
// render at real density: 54 scenes, 1050 dialogue lines, 27 characters, 26
// locations. (This said 289 dialogue lines, which was one character's count
// rather than the project's.)
import scenesData from './data/scenes.json'
import dialoguesData from './data/dialogues.json'
import charactersData from './data/characters.json'
import placeBuilderStates from './data/place-builder-states.json'
import storyOverview from './data/story-overview.json'
import readingReadiness from './data/reading-readiness.json'
import locationsData from './data/locations.json'
import characterAnalyses from './data/character-analyses.json'
import locationAnalyses from './data/location-analyses.json'
import sceneAnalyses from './data/scene-analyses.json'
import voicesData from './data/voices.json'
import castingData from './data/casting.json'
import providerStatus from './data/provider-status.json'
import compositionData from './data/composition.json'
import servicesData from './data/services.json'
import setupData from './data/setup.json'
import stalenessData from './data/staleness.json'
import AnalysisStale from '@khaos-machine/khaotik-ui/components/svelte/AnalysisStale.svelte'
import FinishSetupConfirm from '@khaos-machine/khaotik-ui/components/svelte/FinishSetupConfirm.svelte'
import GenerationFailureDetails from '@khaos-machine/khaotik-ui/components/svelte/GenerationFailureDetails.svelte'
import ImageThumb from '@khaos-machine/khaotik-ui/components/svelte/ImageThumb.svelte'
import PlaybackEventInspector from '@khaos-machine/khaotik-ui/components/svelte/PlaybackEventInspector.svelte'
import ProviderDisclosure from '@khaos-machine/khaotik-ui/components/svelte/ProviderDisclosure.svelte'
import QuitPrompt from '@khaos-machine/khaotik-ui/components/svelte/QuitPrompt.svelte'
import RefusalOffer from '@khaos-machine/khaotik-ui/components/svelte/RefusalOffer.svelte'
import StaleSheet from '@khaos-machine/khaotik-ui/components/svelte/StaleSheet.svelte'
import ProjectStatusHUD from '@khaos-machine/khaotik-ui/components/svelte/ProjectStatusHUD.svelte'
import Shell from '@khaos-machine/khaotik-ui/components/svelte/Shell.svelte'
import SubjectImages from '@khaos-machine/khaotik-ui/components/svelte/SubjectImages.svelte'
import DialogueInspector from '@khaos-machine/khaotik-ui/components/svelte/DialogueInspector.svelte'
import IdentitySide from '@khaos-machine/khaotik-ui/components/svelte/IdentitySide.svelte'
import LineInspector from '@khaos-machine/khaotik-ui/components/svelte/LineInspector.svelte'
import ReadTimeline from '@khaos-machine/khaotik-ui/components/svelte/ReadTimeline.svelte'
import SceneReads from '@khaos-machine/khaotik-ui/components/svelte/SceneReads.svelte'
import catalogData from './data/catalog.json'
import engineData from './data/engine.json'
import storyGraphData from './data/story-graph.json'
import sceneReadData from './data/scene-read.json'
import CharacterAliases from '@khaos-machine/khaotik-ui/components/svelte/CharacterAliases.svelte'
import CharacterAnalysis from '@khaos-machine/khaotik-ui/components/svelte/CharacterAnalysis.svelte'
import CharacterMentions from '@khaos-machine/khaotik-ui/components/svelte/CharacterMentions.svelte'
import CharacterRecordings from '@khaos-machine/khaotik-ui/components/svelte/CharacterRecordings.svelte'
import charactersDestination from './data/characters-destination.json'
import CharacterDetail from '@khaos-machine/khaotik-ui/components/svelte/CharacterDetail.svelte'
import CharacterSide from '@khaos-machine/khaotik-ui/components/svelte/CharacterSide.svelte'
import VoiceBrief from '@khaos-machine/khaotik-ui/components/svelte/VoiceBrief.svelte'
import voiceBriefs from './data/voice-briefs.json'
import CharacterTable from '@khaos-machine/khaotik-ui/components/svelte/CharacterTable.svelte'
import { NARRATOR } from '@khaos-machine/khaotik-ui/components/svelte/lib/characters.js'
import SceneAnalysis from '@khaos-machine/khaotik-ui/components/svelte/SceneAnalysis.svelte'
import SceneDetail from '@khaos-machine/khaotik-ui/components/svelte/SceneDetail.svelte'
import SceneSide from '@khaos-machine/khaotik-ui/components/svelte/SceneSide.svelte'
import SceneTable from '@khaos-machine/khaotik-ui/components/svelte/SceneTable.svelte'
import scenesDestination from './data/scenes-destination.json'
import engineAnalysis from './data/engine-v0/analysis.json'
import engineScenes from './data/engine-v0/scenes.json'
import engineCharacters from './data/engine-v0/characters.json'
import engineCharacterItems from './data/engine-v0/character-items.json'
import engineLocations from './data/engine-v0/locations.json'
import engineCompositions from './data/engine-v0/compositions.json'
import engineCompositionItems from './data/engine-v0/composition-items.json'
import engineSceneItems from './data/engine-v0/scene-items.json'
import engineLocationItems from './data/engine-v0/location-items.json'
import engineObjects from './data/engine-v0/objects.json'
import engineObjectItems from './data/engine-v0/object-items.json'
import engineStoryEntry from './data/engine-v0/story-entry.json'
import engineStory from './data/engine-v0/story.json'
import LocationHeadings from '@khaos-machine/khaotik-ui/components/svelte/LocationHeadings.svelte'
import ObjectDetail from '@khaos-machine/khaotik-ui/components/svelte/ObjectDetail.svelte'
import ObjectSide from '@khaos-machine/khaotik-ui/components/svelte/ObjectSide.svelte'
import ObjectTable from '@khaos-machine/khaotik-ui/components/svelte/ObjectTable.svelte'
import PlaceAnalysis from '@khaos-machine/khaotik-ui/components/svelte/PlaceAnalysis.svelte'
import PlaceAreas from '@khaos-machine/khaotik-ui/components/svelte/PlaceAreas.svelte'
import PlaceDetail from '@khaos-machine/khaotik-ui/components/svelte/PlaceDetail.svelte'
import StoryOverview from '@khaos-machine/khaotik-ui/components/svelte/StoryOverview.svelte'
import StoryOverviewOutline from '@khaos-machine/khaotik-ui/components/svelte/StoryOverviewOutline.svelte'
import StoryOverviewScreen from '@khaos-machine/khaotik-ui/components/svelte/StoryOverviewScreen.svelte'
import StoryOverviewSide from '@khaos-machine/khaotik-ui/components/svelte/StoryOverviewSide.svelte'
import StoryOverviewStrip from '@khaos-machine/khaotik-ui/components/svelte/StoryOverviewStrip.svelte'
import ReadingReadiness from '@khaos-machine/khaotik-ui/components/svelte/ReadingReadiness.svelte'
import PlaceSide from '@khaos-machine/khaotik-ui/components/svelte/PlaceSide.svelte'
import PlaceTable from '@khaos-machine/khaotik-ui/components/svelte/PlaceTable.svelte'
import PlacePlan from '@khaos-machine/khaotik-ui/components/svelte/PlacePlan.svelte'
import PlaceViewer from '@khaos-machine/khaotik-ui/components/svelte/PlaceViewer.svelte'
// The kit's constructed conformance place, at the kit version khaosd serves (data/place-conformance/README.md).
import placeConformance from './data/place-conformance/definition.json'
import placeConformanceModelData from './data/place-conformance/model.glb?inline'
import PlaceReview from '@khaos-machine/khaotik-ui/components/svelte/PlaceReview.svelte'
import PlaceBuildRounds from '@khaos-machine/khaotik-ui/components/svelte/PlaceBuildRounds.svelte'
import PlaceStructure from '@khaos-machine/khaotik-ui/components/svelte/PlaceStructure.svelte'
import ShotPrevis from '@khaos-machine/khaotik-ui/components/svelte/ShotPrevis.svelte'
import ShotPlan from '@khaos-machine/khaotik-ui/components/svelte/ShotPlan.svelte'
// The kit's constructed conformance shot and its own models, at khaos-previs-kit v0.8.0
// (data/shot-conformance/README.md), as a shot of khaosd's previs read.
import { blocking as shotBlocking, crateDefinition as shotCrate, definition as shotPlace, previsShot, ROVER_KEY, twinShot } from './data/shot-conformance/previs.js'
import shotPlaceModelData from './data/shot-conformance/place.glb?inline'
import shotRoverModelData from './data/shot-conformance/rover.glb?inline'
import shotCrateModelData from './data/shot-conformance/crate.glb?inline'
// The viewer takes the model as bytes, as the app passes them after reading khaosd's .glb over
// its byte transport. The catalog inlines the fixture and decodes it, so nothing is fetched.
/** @param {string} data An inlined asset's data: URL. */
const inlineBytes = (data) => Uint8Array.from(atob(data.split(',')[1]), (c) => c.charCodeAt(0))
const placeConformanceModel = inlineBytes(placeConformanceModelData)
// One scene's previs models, as the app hands them over after reading them for the scene.
const shotPrevisScene = {
  definition: shotPlace,
  place: inlineBytes(shotPlaceModelData),
  figures: { [ROVER_KEY]: inlineBytes(shotRoverModelData) },
  objects: { Crate: inlineBytes(shotCrateModelData) },
  oncamera: () => {},
  onload: () => {},
}
// The same shot's plan, with the Crate's definition for its footprint.
const shotPlanReady = { blocking: shotBlocking, definition: shotPlace, objectDefinitions: { Crate: shotCrate }, names: { Rover: 'Rover', Crate: 'Crate' }, onselect: () => {}, onfigure: () => {} }
// Constructed from the conformance place: a review-ready revision with its two cameras as sheet
// panels and the agent's panel checks. The kit ships no line art or sheet image for it, so the
// catalog shows the sheet's and the panels' missing-image state.
const placeReviewDefinition = {
  ...placeConformance,
  id: 'place_definition_conformance',
  designRevisionIds: ['design_revision_conformance'],
  cameras: placeConformance.cameras.map((c, i) => ({ ...c, purpose: 'sheetPanel', sheet: { designRevisionId: 'design_revision_conformance', panel: i + 1 } })),
  panelChecks: [
    { cameraId: 'Corner', verdict: 'matches' },
    { cameraId: 'Back', verdict: 'differs', mismatches: ['The desk sits against the back wall in the sheet.'] },
  ],
  review: { state: 'unreviewed', notes: '' },
}
const placeReviewDraft = {
  ...placeReviewDefinition,
  openings: placeReviewDefinition.openings.map((o) => (o.id === 'Doorway' ? { ...o, width: 1.1 } : o)),
}
// A Place Build's rounds, from the line art khaosd 0.188.0 serves for one real job
// (data/place-build-rounds/README.md). Round 1's draft cannot be built, so it has no picture.
const buildRoundArt = import.meta.glob('./data/place-build-rounds/*.webp', { eager: true, query: '?inline', import: 'default' })
const BUILD_CAMERAS = [['SheetPanel1KitchenLiving', 'Sheet panel 1 kitchen living'], ['SheetPanel2Bedroom', 'Sheet panel 2 bedroom'], ['SheetPanel3Hallway', 'Sheet panel 3 hallway'], ['SheetPanel4Bathroom', 'Sheet panel 4 bathroom']]
/** @param {number} round @param {string} camera */
const buildArt = (round, camera) => buildRoundArt[`./data/place-build-rounds/round${round}-${camera}.webp`]
const buildRounds = [1, 2, 3, 4].map((round) => ({ round, kind: 'draft', problems: 0, thumbnail: buildArt(round, 'SheetPanel2Bedroom') }))
const BUILD_PROBLEMS = { SheetPanel2Bedroom: ['The camera is inside the fixture BedroomBed.', 'A wall blocks most of the view.'], SheetPanel4Bathroom: ['The view looks through a closed door.'] }
/** @param {number} round @param {boolean} [problems] */
const buildRoundDetail = (round, problems = false) => ({
  cameras: BUILD_CAMERAS.map(([id, label]) => ({ id, label, url: buildArt(round, id), problems: (problems && BUILD_PROBLEMS[id]) || [] })),
  unseenRooms: problems ? ['Linen closet'] : [],
})
const buildRoundsWithProblems = buildRounds.map((r, i) => ({ ...r, problems: [2, 1, 0, 3][i], kind: i === 3 ? 'final' : 'draft' }))
const buildRounds24 = Array.from({ length: 24 }, (_, i) => ({ ...buildRounds[i % 4], round: i + 1, problems: i % 5 === 2 ? 1 : 0, kind: i === 23 ? 'final' : 'draft' }))
const placeReviewReady = { advanced: true, definition: placeReviewDefinition, model: placeConformanceModel, onselect: () => {}, onload: () => {}, onreview: () => {}, onedit: () => {}, onsave: () => {}, onreload: () => {}, onopenblender: () => {} }
import SubjectDesign from '@khaos-machine/khaotik-ui/components/svelte/SubjectDesign.svelte'
import placesDestination from './data/places-destination.json'
import AudioDetail from '@khaos-machine/khaotik-ui/components/svelte/AudioDetail.svelte'
import AudioSide from '@khaos-machine/khaotik-ui/components/svelte/AudioSide.svelte'
import AudioTable from '@khaos-machine/khaotik-ui/components/svelte/AudioTable.svelte'
import ImageDetail from '@khaos-machine/khaotik-ui/components/svelte/ImageDetail.svelte'
import ImageSide from '@khaos-machine/khaotik-ui/components/svelte/ImageSide.svelte'
import ImageTable from '@khaos-machine/khaotik-ui/components/svelte/ImageTable.svelte'
import RefusedTakes from '@khaos-machine/khaotik-ui/components/svelte/RefusedTakes.svelte'
import { imageRows } from '@khaos-machine/khaotik-ui/components/svelte/lib/images.js'
import imagesAudio from './data/images-audio-destination.json'
import ExtractionReview from '@khaos-machine/khaotik-ui/components/svelte/ExtractionReview.svelte'
import ReviewOccurrences from '@khaos-machine/khaotik-ui/components/svelte/ReviewOccurrences.svelte'
import ReviewQueue from '@khaos-machine/khaotik-ui/components/svelte/ReviewQueue.svelte'
import ReviewSide from '@khaos-machine/khaotik-ui/components/svelte/ReviewSide.svelte'
import ReviewSuggestions from '@khaos-machine/khaotik-ui/components/svelte/ReviewSuggestions.svelte'
import { characterNamed, nameIn, reviewTitle } from '@khaos-machine/khaotik-ui/components/svelte/lib/review.js'
import reviewDestination from './data/review-destination.json'
import Activity from '@khaos-machine/khaotik-ui/components/svelte/Activity.svelte'
import ModelsPane from '@khaos-machine/khaotik-ui/components/svelte/ModelsPane.svelte'
import BudgetPane from '@khaos-machine/khaotik-ui/components/svelte/BudgetPane.svelte'
import ProviderSetup from '@khaos-machine/khaotik-ui/components/svelte/ProviderSetup.svelte'
import SetupConnect from '@khaos-machine/khaotik-ui/components/svelte/SetupConnect.svelte'
import Setup from '@khaos-machine/khaotik-ui/components/svelte/Setup.svelte'
import ProblemReport from '@khaos-machine/khaotik-ui/components/svelte/ProblemReport.svelte'
import ProjectHistory from '@khaos-machine/khaotik-ui/components/svelte/ProjectHistory.svelte'
import ProjectWindow from '@khaos-machine/khaotik-ui/components/svelte/ProjectWindow.svelte'
import Resources from '@khaos-machine/khaotik-ui/components/svelte/Resources.svelte'
import Splash from '@khaos-machine/khaotik-ui/components/svelte/Splash.svelte'
import VoiceRow from '@khaos-machine/khaotik-ui/components/svelte/VoiceRow.svelte'
import Voices from '@khaos-machine/khaotik-ui/components/svelte/Voices.svelte'
import appWindowsData from './data/app-windows.json'

import ActivityFeedStatus from '@khaos-machine/khaotik-ui/components/svelte/ActivityFeedStatus.svelte'
import { logEvents } from '@khaos-machine/khaotik-ui/components/svelte/lib/activity.js'

import { DEMO_COVER, DEMO_COVER_SRCSET, demoFigureFor } from './demo-cover.js'
import { createRawSnippet } from 'svelte'

// Button's label is a snippet, so its examples pass one built from plain text.
const buttonLabel = (text) => createRawSnippet(() => ({ render: () => `<span>${text}</span>` }))
// D62/D74 illustrative layout stress; not a captured name/action. Join the committed
// engine-v0/characters.json name strings, repeat, slice to 200; remove spaces for the second form.
const buttonStressNames = engineCharacters.characters.map((character) => character.name).join(' ')
const buttonStressSpaced = buttonStressNames.repeat(Math.ceil(200 / buttonStressNames.length)).slice(0, 200)
const buttonStressWord = buttonStressSpaced.replace(/\s/g, '').repeat(200).slice(0, 200)

// The desktop shell's fixtures (data-layer plan, Phase K). The Story preset of audit
// §3.3, with the captured B4P characters and scenes in its panes so the panes carry
// real content rather than names.
const escapeHtml = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const dockPanels = {
  source: { label: 'Story', min: 180, size: 220 },
  table: { label: 'Characters', min: 320, size: 420 },
  detail: { label: 'Detail', min: 280 },
  inspector: { label: 'Inspector', min: 260, size: 300 },
  activity: { label: 'Activity', min: 260, size: 300 },
}
const dockStory = {
  kind: 'split', id: 'root', direction: 'row', fixed: 'start', size: 220,
  children: [
    { kind: 'group', id: 'g-source', panels: ['source'], active: 'source' },
    {
      kind: 'split', id: 'right', direction: 'row', fixed: 'end', size: 300, overlay: true,
      children: [
        {
          kind: 'split', id: 'middle', direction: 'row', fixed: 'start', size: 420,
          children: [
            { kind: 'group', id: 'g-table', panels: ['table'], active: 'table' },
            { kind: 'group', id: 'g-detail', panels: ['detail'], active: 'detail' },
          ],
        },
        { kind: 'group', id: 'g-inspector', panels: ['inspector', 'activity'], active: 'inspector' },
      ],
    },
  ],
}
const dockPanelBody = {
  source: () => `<ul style="margin:0;padding:8px;list-style:none">${['Characters', 'Scenes', 'Places', 'Objects'].map((x) => `<li>${x}</li>`).join('')}</ul>`,
  table: () => `<ul style="margin:0;padding:8px;list-style:none">${charactersData.slice(0, 20).map((c) => `<li>${escapeHtml(c.name)}</li>`).join('')}</ul>`,
  detail: () => `<p style="margin:0;padding:8px">${escapeHtml(charactersData[0]?.name ?? '')}</p>`,
  inspector: () => `<p style="margin:0;padding:8px">${escapeHtml(scenesData[0]?.slugline ?? '')}</p>`,
  activity: () => '<p style="margin:0;padding:8px">No activity in this capture.</p>',
}
// The Story window's destinations, counted from the B4P capture. Objects is the
// capture's honest zero (audit §1.8); Review carries no count, so none renders.
const sourceSections = [
  {
    id: 'story', label: 'Story',
    items: [
      { id: 'characters', label: 'Characters', icon: 'user', count: charactersData.length },
      { id: 'scenes', label: 'Scenes', icon: 'film-slate', count: scenesData.length },
      { id: 'places', label: 'Places', icon: 'map-pin', count: locationsData.length },
      { id: 'objects', label: 'Objects', icon: 'cube', count: 0 },
    ],
  },
  { id: 'work', label: 'Work', items: [{ id: 'review', label: 'Review', icon: 'flag' }] },
]
// The data layer's short-term four modes (plan OQ2, OQ3: Assemble is later).
const workspaceModes = [
  { value: 'story', label: 'Story' },
  { value: 'review', label: 'Review' },
  { value: 'cast', label: 'Cast' },
  { value: 'perform', label: 'Perform' },
]
// The cloud app's views, for the phone toolbar row: Screenplay is the widest label.
const phoneModes = ['Overview', 'Screenplay', 'Data', 'Atlas', 'Player'].map((label) => ({ value: label.toLowerCase(), label }))
// The toolbar's command buttons. The disabled reason is the audit's own example of
// engine state the registry reads (audit §3.11).
const toolbarCommands = [
  { id: 'character.cast', label: 'Cast voice', icon: 'microphone', shortcut: '⌘⏎' },
  { id: 'scene.read', label: 'Read scene', icon: 'play', disabledReason: 'DESMOND has no voice' },
]
const toolbarPanes = [
  { id: 'source', label: 'Source list', icon: 'sidebar-simple', shown: true },
  { id: 'inspector', label: 'Inspector', icon: 'sidebar', shown: true },
]
// DataTable's fixture: the 1,050 captured B4P dialogue lines, enough to scroll a
// virtualised window through, grouped by scene in the second example.
const dialogueColumns = [
  { key: 'character', label: 'Character', width: '140px', value: (d) => d.character },
  { key: 'text', label: 'Line', width: 'minmax(240px, 1fr)', value: (d) => d.text },
  { key: 'scene', label: 'Scene', width: 'minmax(160px, 260px)', value: (d) => d.scene_slugline },
]
// ScreenplayText's fixture: the opening scene as the captured composition serves it,
// a slugline then each event, with a character cue before each line of dialogue.
const screenplayElements = (segment) => [
  { id: `${segment.sceneId}:slug`, kind: 'slugline', text: segment.label },
  ...segment.events.flatMap((e) =>
    e.elementType === 'dialogue' && e.characterName
      ? [{ id: `${e.elementId}:cue`, kind: 'character', text: e.characterName }, { id: e.elementId, kind: 'dialogue', text: e.text }]
      : [{ id: e.elementId, kind: e.elementType, text: e.text }]),
]
// TextAreaField's soft count (#190): a real parenthetical, and a real line past the example limit.
const countedDirection = compositionData.segments.flatMap((segment) => segment.events).find((event) => event.parenthetical && !/CONT'D|V\.O\./.test(event.parenthetical))?.parenthetical ?? ''
const overLimitText = dialoguesData.find((d) => d.text.length > 300)?.text ?? ''
const screenplayDocument = {title:'BROKEN IN 4 PLACES',scenes:compositionData.segments.filter(segment=>segment.sceneId).map(segment=>({id:segment.sceneId,heading:segment.label,blocks:segment.events.map(event=>({id:event.elementId,kind:event.elementType,text:event.text??'',speaker:event.characterName??'',parenthetical:event.parenthetical??'',centered:false,simultaneous:false,editable:['action','dialogue'].includes(event.elementType)}))}))}
// CommandPalette's commands: the toolbar's, plus the window ones the registry will hold.
const paletteCommands = [
  ...toolbarCommands.map((c) => ({ ...c, group: c.id.startsWith('scene') ? 'Scene' : 'Character' })),
  { id: 'window.reset', label: 'Reset Workspace', group: 'Window' },
  { id: 'window.inspector', label: 'Show Inspector', group: 'Window', shortcut: '⌥⌘I' },
]
// The Voice pop-up's items: the captured voice catalog, the same-named voice suggested.
const voiceItems = voicesData.slice(0, 12).map((v) => ({ id: v.id, label: v.name, detail: v.provider ?? '' }))
const dockPanel = createRawSnippet((id) => ({ render: () => `<div>${(dockPanelBody[id()] ?? (() => ''))()}</div>` }))

// The real cast assignment from casting.json (characterId → voiceProfileId),
// joined against the voice catalog (voices.json). A cast whose voice
// profile is missing from the catalog stays honestly unresolved (voice: null) —
// the Casting tab renders that empty state, never a fabricated voice.
const castFor = (character) => {
  const entry = castingData.find((c) => c.characterId === character.id)
  if (!entry) return { voice: null, casting: null }
  const voice = voicesData.find((v) => v.id === entry.voiceProfileId) ?? null
  return {
    voice,
    casting: {
      voiceProfileId: entry.voiceProfileId,
      voiceProfileName: voice?.name ?? entry.voiceProfileName ?? '',
      manualOverride: entry.manualOverride ?? false,
    },
  }
}

// Menu's #223 examples — groups, unavailable items, a current value outside the
// items. Every value is read from a capture here, none typed in:
//
//   voices.json           id → `value`, name → `label`, provider → `group`,
//                         providerId → `groupMark`; the openai, kittentts and
//                         elevenlabs voices only
//   provider-status.json  `isReady: false` for a providerId → `unavailable`
//                         (kittentts and elevenlabs; openai is ready)
//   services.json         `state` of the service whose id is the providerId →
//                         `reason`. Captured: kittentts is "stopped". There is
//                         no elevenlabs service, so its voices are unavailable
//                         with NO reason — the honest state, not a gap filled
//   "Current value unavailable, no reason" sets `value` to the first
//   elevenlabs voice: unavailable because provider-status.json has
//   elevenlabs at `isReady: false`, reasonless because services.json has no
//   elevenlabs entry — the same basis as the elevenlabs items above
//   casting.json          the first stored assignment whose `voiceProfileId` is
//                         absent from voices.json and which carries a
//                         `voiceProfileName` — a real stored voice the live
//                         catalog no longer serves (`castFor` above treats the
//                         same case as unresolved)
//
// GAPS, stated rather than papered over:
//   - Nothing captured carries khaos-manager#364's `route_options`, per-model
//     readiness, or an engine's own reason string. These examples show Menu's
//     shape with voice lists, not routing data.
//   - "stopped" is a SERVICE state, not an engine reason.
//   - No captured value is `''`, so the provider-default `''` item and the
//     `''`-matching-nothing trigger are covered by Menu.test.js (A4, A4b) only.
const MENU_PROVIDERS = ['openai', 'kittentts', 'elevenlabs']
const menuVoiceItems = voicesData
  .filter((v) => MENU_PROVIDERS.includes(v.providerId))
  .map((v) => {
    const ready = providerStatus.find((p) => p.id === v.providerId)?.isReady === true
    const state = servicesData.find((svc) => svc.id === v.providerId)?.state
    return {
      value: v.id,
      label: v.name,
      group: v.provider,
      groupMark: v.providerId,
      ...(ready ? {} : { unavailable: true, ...(state ? { reason: state } : {}) }),
    }
  })
const menuFirstVoice = (providerId) => voicesData.find((v) => v.providerId === providerId)?.id ?? ''
const voiceIds = new Set(voicesData.map((v) => v.id))
const menuStoredElsewhere = castingData.find((c) => !voiceIds.has(c.voiceProfileId) && c.voiceProfileName)

// Real character stats for the builder (no fabricated line/word/scene counts).
// THE CAPTURE IS STALE FOR ONE KEY, and it cannot be refreshed here: #123 and
// #83 mean `fetch-kspd.sh` cannot run and the source package is not on this
// machine. So the rename is applied in the FIXTURE LAYER rather than by editing
// the capture, which has exactly one producer.
//
// khaosd renamed `dialogue_count` to `dialogue_lines` after this capture was
// taken (2026-08-15). Measured by khaos-app against a live khaosd 0.20.0 across
// four projects and 247 character rows: zero carry the old name, and both
// `dashboard/characters` and `story/graph` serve the new one. `story-graph.json`
// in this same directory already carries `dialogue_lines`, captured one day
// later — the two captures straddle the rename.
//
// This renames a key whose rename is measured. It invents no VALUE, which is the
// line the real-data rule draws. Delete it the moment a fresh capture lands.
const characters = charactersData.map(({ dialogue_count, ...rest }) =>
  dialogue_count === undefined ? rest : { ...rest, dialogue_lines: dialogue_count },
)

// Column order is editorial, never inferred: dialogue first because it is what
// a reader looks for, scenes last because it is the coarsest.
const MEASURE_COLUMNS = [
  { key: 'dialogue_lines', label: 'Lines' },
  { key: 'word_count', label: 'Words' },
  { key: 'scene_count', label: 'Scenes' },
]

const desmond = characters.find((c) => c.name === 'Desmond') ?? characters[0]

// Real rows for the row atoms, taken from the same vendored KSPD data the
// lists render — a row fixture built from a hand-written object would drift
// from the list above it without anything noticing.
// ProjectCard's illustrative rows (D62/D74): Khaos Engine's captured story-list entry
// (engine-v0/story-entry.json, Engine 0.11.2) with only `extraction` replaced. The capture
// reaches only `completed` with `pending` null; each row renders a state it cannot reach.
// `notExtracted` carries Engine's values for that state, `key: null` and `pending: 0`.
const storyWith = (extraction) => ({ ...engineStoryEntry, extraction })
const storyExtraction = (state) => storyWith({ ...engineStoryEntry.extraction, state })

// A premium and a standard voice from the voice catalog, for the badge.
const premiumVoice = voicesData.find((v) => v.qualityTier === 'premium')
// khaosd's refusal to draw peaks from a non-WAV generation, in its own words
// (khaos-manager cmd/khaosd/synth.go, AUDIO_NOT_DECODABLE). ILLUSTRATIVE as a pairing
// (D62): the clip it is shown beside is not that generation.
const peaksFailure = "the generation's audio is audio/mpeg; peaks are drawn from audio/wav only"
const standardVoice = voicesData.find((v) => v.qualityTier === 'standard')

// TakeList (#216). ILLUSTRATIVE, NOT CAPTURED (D62): khaosd serves no take
// route until khaos-manager's M1 slice ships `GET /api/story/takes`, so there is
// no payload to capture. What IS real: the speaker and line (Madison's first line
// in dialogues.json), her cast voice (casting.json joined to voices.json by
// `castFor`), and that voice's audition clip (public/samples/) as the playable
// audio, standing in for take audio that does not exist yet. The ids, labels and times are
// invented to fill the shape; replace them with a capture once M1 serves one.
//
// THE SHAPE IS THE ENGINE'S (#217 review, F3). Ids are `take_` plus a ULID, as
// plan K4 mints them, and each ULID's time part encodes that take's `createdAt`,
// because K4 compares the two. The random part is fixed so the fixture is stable.
// The list is NEWEST FIRST, the order M1's `ListTakes` returns. `takesAfter(n)`
// is the listing as it stood once n takes existed: Take n down to Take 1.
const takeSpeaker = charactersData.find((c) => c.name === 'Madison')
const takeLine = dialoguesData.find((d) => d.character === 'Madison')
const takeVoice = takeSpeaker ? castFor(takeSpeaker).voice : null
const illustrativeTakes = [
  ['take_01M3MY59D08KE4YS5PJ1WZN3FA', 'Take 6', '2026-09-28T21:19:00Z'],
  ['take_01M3MXZSM01CV6TB9QX2DM7RGH', 'Take 5', '2026-09-28T21:16:00Z'],
  ['take_01M3MXT9V05ZP8HN3WJ0FKSY4E', 'Take 4', '2026-09-28T21:13:00Z'],
  ['take_01M3MXMT209D4KR2XV7MT1QB6C', 'Take 3', '2026-09-28T21:10:00Z'],
  ['take_01M3MXFA903HNW6FZP0SJ5EYGA', 'Take 2', '2026-09-28T21:07:00Z'],
  ['take_01M3MX9TG07Q2M9XK4TD1VBC8R', 'Take 1', '2026-09-28T21:04:00Z'],
].map(([id, label, createdAt]) => ({
  id,
  label,
  createdAt,
  voiceName: takeVoice?.name ?? '',
  src: takeVoice?.sampleURL ?? '',
}))
const takesAfter = (n) => illustrativeTakes.slice(-n)
// Instantiated from the daemon's own format string for UNCAST_CHARACTER
// (khaos-manager `cmd/khaosd/synth_table_read.go`, `dialogueLineFor`), with ids
// from the vendored data. Madison IS cast in casting.json; the sentence shows the
// wording and shape, not a state this project is in.
const uncastReason = `element ${takeLine?.element_id ?? ''}: character ${takeSpeaker?.id ?? ''} has no cast voice`
// KSPD's own refusal for a package whose ledger is older than v3, as the error
// chain renders it: `ErrNotConformant` (kspdprotocol `write_errors.go`) wrapped
// by `readRecoveryLedger` (`story_transaction_recovery.go`). khaosd surfaces it
// as PACKAGE_NOT_TRANSACTIONAL; its own wording lands with M1 and may differ.
const noTakesReason = 'kspd: document does not conform: story transaction needs a v3 ledger'
// KSPD's own `ErrStoryDataConflict` text (kspdprotocol `write_errors.go`), which
// revision 4 makes the answer for a take whose audio file is missing.
const takeConflict = 'kspd: story data differs from committed snapshot'
const takeHandlers = { onGenerate: () => {}, onChoose: () => {}, onDelete: () => {}, onDownload: () => {} }
// TakeStack (#189). The same ILLUSTRATIVE takes (D62), as Perform's host would pass
// them: newest first, its names, and its accessible names ("AI-generated" is Alpine's
// word). The length is MEASURED: every clip in public/samples/ is 4.36 s by `afinfo`
// (2026-12-13). Madison's cast voice is not in the captured catalog, so the voice is
// the first captured voice with a sample, paired illustratively. Every direction is
// blank ("no direction"): no captured Engine data carries a take's direction
// (apps/catalog/src/data/, 2026-12-14), and a script parenthetical is the line's
// direction, not a take's. The long name and voice example is D62/D74 layout stress,
// built as the Button stress above is: its name is `buttonStressSpaced` (the committed
// engine-v0/characters.json names), its voice the voices.json names, joined and
// sliced. The stale reason, choose reason, failure and uncertain words, and the error
// message are invented host words to show the shape; Engine serves none of them.
const stackVoice = voicesData.find((v) => v.sampleURL) ?? null
const stackTakes = illustrativeTakes.slice(-3).map((take) => ({
  id: take.id, name: take.label, accessibleName: `${take.label}, AI-generated`, durationMs: 4358,
  direction: '', voice: stackVoice?.name ?? '', playable: Boolean(stackVoice?.sampleURL),
}))
const stackStressVoice = voicesData.map((v) => v.name).join(' ').slice(0, 120)
const stackHandlers = { onplay: () => {}, onstop: () => {}, onchoose: () => {}, onfocustake: () => {} }
const stackCaption = 'Voices are AI-generated.'
// KR2 (#200): a line's auditions, as Alpine's Cast host would pass them (§A4.4).
// ILLUSTRATIVE (D62): each row is named by a captured voice with a sample; the
// measured length is the bundled samples' 4.36 s, and one held audition has no
// measured length (AM1-3: "length not known"). No captured data carries a direction,
// so `meta` is the host's "no direction". The busy and expired words are the design's
// (§A4.4, §A4.5); the action labels are host words, and no price is invented.
const auditionVoices = voicesData.filter((v) => v.sampleURL).slice(0, 4)
const auditionRow = (voice, extra = {}) => ({
  id: `audition-${voice.id}`, name: voice.name, accessibleName: `${voice.name}'s audition, AI-generated`,
  durationMs: 4358, meta: 'no direction', playable: true,
  actions: [{ id: 'candidate', label: 'Make candidate', accessibleName: `Make ${voice.name} a candidate` }], ...extra,
})
const auditionTakes = [
  auditionRow(auditionVoices[0], { durationMs: null, playable: false, state: 'busy', message: 'Speaking the line…', actions: [] }),
  auditionRow(auditionVoices[1]),
  auditionRow(auditionVoices[2], { durationMs: null }),
  auditionRow(auditionVoices[3], { playable: false, state: 'expired', message: 'Expired after a day.', actions: [{ id: 'again', label: 'Audition again' }] }),
]
// The Perform diagnostic host's takes: the same three, each on a different bundled
// sample so a listener hears which take the one owner is playing. Test media, not takes.
const performTakes = stackTakes.map((take, i) => ({ ...take, playable: true, url: ['samples/female.m4a', 'samples/male.m4a', 'samples/neutral.m4a'][i] }))
// VoiceStudio's lock mode (D90): a designed voice, made up for the catalog — see its examples.
const lockLine = dialoguesData.find((d) => d.character === 'Madison' && !/[.!?]\s/.test(d.text))
const lockingVoice = { name: 'Narrator', description: 'A calm, low storyteller who lets each line land', locked: false }

// The nine preset speakers Qwen3-TTS CustomVoice ships — the `voice` field on a
// speech request. A fixed set, documented in khaos-synth's speech stack.
const presetSpeakers = [
  { id: 'aiden', name: 'Aiden' },
  { id: 'serena', name: 'Serena' },
  { id: 'vivian', name: 'Vivian' },
  { id: 'eric', name: 'Eric' },
  { id: 'ryan', name: 'Ryan' },
  { id: 'dylan', name: 'Dylan' },
  { id: 'sohee', name: 'Sohee' },
  { id: 'ono_anna', name: 'Ono Anna' },
  { id: 'uncle_fu', name: 'Uncle Fu' },
]

// TimeChart's series. ILLUSTRATIVE (D62): Khaos Cloud's admin `days` shape, which
// no khaosd capture carries. Fourteen days, so the axis has labels to thin.
const TIME_CALLS = [12, 30, 18, 0, 44, 25, 9, 61, 38, 20, 15, 52, 33, 27]
  .map((value, i) => ({ day: '2026-11-' + String(i + 1).padStart(2, '0'), value }))
const TIME_SPEND = TIME_CALLS.map((p, i) => ({ day: p.day, value: p.value * 0.035, floor: i === 7 }))

// BarChart's distributions, counted from the committed scenes rather than typed
// in — the fetch now carries `timeOfDay` and `type` for exactly this. Derived
// rather than literal so the chart cannot quietly disagree with the scene list
// beside it in the catalog.
const countBy = (key) => {
  const counts = new Map()
  for (const scene of scenesData) {
    const value = scene[key]
    if (!value) continue
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return [...counts].sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value }))
}
const timeOfDay = countBy('timeOfDay')
const sceneType = countBy('type')

// The location-inspector case: a ranked list, from the real per-character scene
// counts in characters.json.
const occupants = charactersData
  .slice()
  .sort((a, b) => (b.scene_count ?? 0) - (a.scene_count ?? 0))
  .slice(0, 6)
  .map((c) => ({ label: c.name, value: c.scene_count ?? 0 }))

// The Settings rail as Khaos App draws it: its panes in order
// (khaos-app src/app/settings.svelte.ts:84-91), with Routing, On-device Engines
// and Models shown only on the Advanced path (:75-76, :600).
const SETTINGS_PANES = [
  { id: 'providers', label: 'Providers', icon: 'cpu' },
  { id: 'routing', label: 'Routing', icon: 'signpost' },
  { id: 'engines', label: 'On-device Engines', icon: 'waveform' },
  { id: 'models', label: 'Models', icon: 'database' },
  { id: 'engine', label: 'Engine', icon: 'lightning' },
  { id: 'general', label: 'General', icon: 'gear' },
]
const ADVANCED_ONLY_PANES = new Set(['routing', 'engines', 'models'])
const settingsPanesFor = (path) => (path === 'basic' ? SETTINGS_PANES.filter((p) => !ADVANCED_ONLY_PANES.has(p.id)) : SETTINGS_PANES)

// The Basic-or-Advanced choice, worded as Khaos App words it
// (khaos-app src/app/onboarding.svelte.ts, pathChoices) from khaosd's captured
// setup (setup.json). What Advanced needs comes from the engine verbatim. The
// capture carries no download size, so the size sentence is the app's
// "not known yet" one.
const capturedSetup = setupData.setup
const advancedNeeds = [
  capturedSetup.advanced.dependencies.length > 0 ? `Needs ${capturedSetup.advanced.dependencies.join(', ')}.` : '',
  capturedSetup.advanced.storage_bytes === null ? 'Model downloads are large; the size is not known yet.' : '',
].filter(Boolean).join(' ')
const PATH_TITLES = { basic: 'Basic', advanced: 'Advanced' }
const PATH_CAPTIONS = {
  basic: 'Use AI services in the cloud with your account. Nothing to install.',
  advanced: `Run models on this Mac and choose providers yourself. ${advancedNeeds}`,
}
const pathChoices = capturedSetup.offered.map((value) => ({
  value,
  title: value === capturedSetup.suggested ? `${PATH_TITLES[value]} (recommended)` : PATH_TITLES[value],
  caption: PATH_CAPTIONS[value],
}))
// SettingsWindow's Providers head, from the captured setup.
/** @param {boolean} advanced */
const settingsWindowPath = (advanced) => ({
  path: advanced ? 'advanced' : capturedSetup.path, options: pathChoices, advancedCaption: PATH_CAPTIONS.advanced,
  saving: false, error: '', advanced, history: advanced, gitSync: false, featureSaving: false, featureError: '', needed: [], installable: [],
})
// Routing rows: one grouped picker that is ready, and one capability that is read-only (illustrative).
const settingsWindowRouting = [{
  id: 'text', title: 'Text', rows: [
    { id: 'analysis.text', label: 'Analysis', enabled: true, providerTitle: 'OpenRouter', modelLabel: 'deepseek-v4.1-flash', routeLabel: 'OpenRouter · deepseek-v4.1-flash', tone: 'success', quietModel: true, note: '', error: '',
      control: { kind: 'grouped', selectedKey: 'openrouter/deepseek-v4.1-flash', groups: [{ title: 'OpenRouter', options: [{ key: 'openrouter/deepseek-v4.1-flash', label: 'deepseek-v4.1-flash', disabled: false }] }] } },
    { id: 'chat.project', label: 'Project chat', enabled: false, providerTitle: '', modelLabel: '', routeLabel: 'Not routed', tone: 'neutral', quietModel: false, note: 'khaosd routes this capability nowhere yet.', error: '', control: { kind: 'read-only' } },
  ],
}]

// Real readiness, straight from provider-status.json — `anthropic` shows as not
// ready because it is not ready, which is the state a settings screen exists to
// report. StatusPill rather than LabeledField because the canvas nests one level
// of slotted content, and a label column with nothing in it says less than a
// pill that carries the answer.
// ProviderSetup's list, from the captured readiness: running servers read as ready.
const setupProviders = providerStatus.slice(0, 6).map((p) => ({
  id: p.id,
  title: p.id,
  description: '',
  connection: p.isReady ? 'connected' : 'not-connected',
  baseUrl: '',
  setupUrl: '',
  docsUrl: '',
  setupInstructions: '',
}))

// Setup's checklist: the tools khaosd's health reports (engine.json), each as it stands.
const setupSections = [{
  id: 'required', title: 'Required', installable: [], emptyLabel: 'khaosd reported nothing required.',
  items: engineData.tools.map((tool) => ({ id: tool.id, name: tool.id, state: tool.available ? 'installed' : 'available', required: true, caption: tool.semver ?? '' })),
}]
const setupDigest = [
  { id: 'required', title: 'What Khaos needs', purpose: 'The tools Khaos Machine runs on.', status: 'Ready', settled: true, ready: setupSections[0].items.length, total: setupSections[0].items.length },
  { id: 'engines', title: 'On-device engines', purpose: 'Speech that runs on this Mac.', status: 'Not set up', settled: false, ready: 0, total: 2 },
]
/** @param {'path' | 'features' | 'summary'} view */
const setupOnboarding = (view) => ({
  view, changing: false, stepAt: view === 'summary' ? 0 : view === 'path' ? 1 : 2, stepCount: 3, refusal: null, saving: false,
  path: { choice: capturedSetup.path ?? '', options: pathChoices },
  configuration: null,
  preference: { choice: 'cloud', options: [], note: '', because: [] },
  features: [
    { id: 'analysis', title: 'Analyse my scripts', caption: 'Reads a screenplay and finds its characters, places and scenes.', locked: true, checked: true, cloudOnly: false },
    { id: 'voices', title: 'Voices and table reads', caption: 'Hear the script read aloud.', locked: false, checked: true, cloudOnly: false },
    { id: 'chat', title: 'Ask about my story', caption: 'Ask questions about the script.', locked: false, checked: false, cloudOnly: false },
  ],
  summary: {
    pathTitle: PATH_TITLES[capturedSetup.path] ?? null, canChangePath: capturedSetup.offered.length > 1, preferenceTitle: null,
    turnedOn: 'Analyse my scripts, Voices and table reads', connections: 'OpenRouter: Connected · Gemini TTS: Connected',
    deviceTitle: 'This Mac', device: 'Nothing needed for the cloud',
  },
})

// The Voices window's list: the first captured voices, as the synth's presets.
// The open stories a hosted voice can be paid from (khaos-app#615). ILLUSTRATIVE: two share a
// title, as two packages of one script do, and are told apart by their file name.
const voicesStories = [
  { id: '/Users/writer/khaos/projects/b4p.kspd', label: 'BROKEN IN 4 PLACES' },
  { id: '/Users/writer/khaos/projects/broken-in-4-places proof.kspd', label: 'BROKEN IN 4 PLACES' },
  { id: '/Users/writer/khaos/projects/parallel-lives.kspd', label: 'PARALLEL LIVES' },
]
const voicesWindowVoices = voicesData.slice(0, 8).map((v) => ({ id: v.id, name: v.name, language: v.language ?? '', source: v.provider ?? '', notLocked: false, group: 'preset' }))

// The project window's cards, counted from the captured data.
const projectWindowOverview = [
  { section: 'characters', total: charactersData.length, analyzed: Object.keys(characterAnalyses).length },
  { section: 'scenes', total: scenesData.length, analyzed: Object.keys(sceneAnalyses).length },
  { section: 'locations', total: locationsData.length, analyzed: Object.keys(locationAnalyses).length },
]
const projectWindowCategories = ['Characters', 'Scenes', 'Locations', 'Objects', 'Review'].map((label) => ({ value: label.toLowerCase(), label }))

// The provider the captured disclosure is for, so its sheet has a title.
const disclosureProvider = setupData.disclosures.slice(0, 1).map((d) => ({
  id: d.providerId, title: d.title, description: '', connection: 'not-connected', signIn: true, baseUrl: '', setupUrl: '', docsUrl: '', setupInstructions: '',
}))

// SetupConnect's rows: one connected kind, one that needs a key (illustrative).
const connectRows = [
  { kind: { id: 'analysis', title: 'Story analysis', readiness: { ready: true } }, providers: [{ id: 'openrouter', title: 'OpenRouter' }], state: 'connected', next: 'ready', acting: 'openrouter', actingTitle: 'OpenRouter', suggested: { provider: 'openrouter' } },
  { kind: { id: 'voice', title: 'Voices', readiness: { ready: false, reason: 'No voice provider is connected.' } }, providers: [{ id: 'elevenlabs', title: 'ElevenLabs' }], state: 'action', next: 'connect-key', acting: 'elevenlabs', actingTitle: 'ElevenLabs', suggested: { provider: 'elevenlabs' } },
]

const providerRows = providerStatus.slice(0, 5).map((p) => ({
  component: StatusPill,
  props: { text: p.id, tone: p.isReady ? 'success' : 'neutral' },
}))

// The Providers pane's head (khaos-app src/ui/Settings.svelte:168-205): the path
// chooser, and under Advanced the two switches, each with the app's own wording.
const pathRows = (path, { history = false, gitSync = false } = {}) => [
  { component: RadioChoiceList, props: { label: 'Basic or Advanced', value: path, options: pathChoices } },
  ...(path === 'advanced'
    ? [
        { component: Toggle, props: { label: 'Project history', hint: 'Save versions of a project so you can go back. Uses git and Git LFS on this Mac.', checked: history } },
        { component: Toggle, props: { label: 'Git sync', hint: 'Push a project to a Git remote and clone one. Needs project history.', checked: gitSync } },
      ]
    : []),
]

// The local-only preferences khaos-app named in #18 — these touch no engine
// state, which is why they are the writable half of its first Settings slice.
const generalRows = [
  { component: Toggle, props: { label: 'Restore last project', hint: 'Reopens the project you were last in.', checked: true } },
  { component: Toggle, props: { label: 'Start khaosd at login', hint: 'The engine stays running between sessions.', checked: false } },
  { component: Toggle, props: { label: 'Check for updates automatically', checked: true, disabled: true } },
]

// Builder state matrices: the Character Builder workbench and the Composer shot
// tools, one example per state they render. Story content is the B4P capture:
// Madison (characters.json, character-analyses.json) and the "Eviction Notice"
// scene (composition.json, scene-analyses.json); a shot's direction is that
// scene's captured action text. Declared illustrative (D62): ids, review states,
// job records and generation states are a state matrix, never captured, and the
// artwork is the demoFigureFor placeholder. Look options are copied verbatim
// from khaosd's look catalog (khaos-manager internal/characterbuilder,
// look_catalog.go and look_styles.go at 039fd3a3). Appearance direction text is
// authored content with no capture, so the brief stays empty: a gap, reported.
const madison = charactersData.find((c) => c.name === 'Madison')
const madisonAnalysis = characterAnalyses.Madison
const madisonFigure = demoFigureFor({ gender: madisonAnalysis?.demographics?.gender })
const emptyBrief = { identityLock: '', wardrobeLock: '', unknowns: [] }
const madisonWorkspace = {
  characterId: madison?.id ?? '', name: 'Madison', draft: { id: 'madison-draft' },
  preparation: { summary: madisonAnalysis?.summary ?? '', evidence: [] },
  references: [], styleReferences: [], candidates: [], jobs: [],
  hasActiveJobs: false, generationReady: true, generationReason: '',
}
const madisonSheet = (id, name, review, selected) => ({
  canSourceHeadshot: true, selected,
  images: [{ id: `${id}-page`, label: name, imageUrl: madisonFigure }],
  revision: { id, designId: 'madison-main', name, review: { state: review, notes: '' }, pages: [{ purpose: 'characterSheet', referenceId: `${id}-page` }] },
})
const madisonImageURLs = { 'sheet-1-page': madisonFigure, 'sheet-2-page': madisonFigure }
const madisonLook = {
  features: [
    { key: 'form', label: 'Character form', options: ['human-like', 'animal-like', 'creature', 'constructed'], randomizable: false },
    { key: 'texture', label: 'Skin / covering', options: ['smooth bare skin', 'freckled skin', 'textured skin'] },
    { key: 'hairTexture', label: 'Hair texture', options: ['tightly coiled', 'loose curls', 'wavy', 'straight'] },
    { key: 'hair', label: 'Hair / crest', options: ['close-cropped', 'long and worn loose', 'pulled back into a low bun', 'shoulder-length locs'] },
    { key: 'hairColor', label: 'Hair / crest color', options: ['black', 'deep brown', 'auburn', 'copper red'] },
    { key: 'build', label: 'Build', options: ['slender', 'medium build', 'full build'] },
  ],
  choices: { form: 'human-like', texture: 'freckled skin', hairTexture: 'loose curls', hair: 'pulled back into a low bun', hairColor: 'auburn', build: 'medium build' },
}
// Found by slugline, not id: a re-parse of the project re-issues every id.
const evictionSceneId = scenesData.find((s) => s.slugline === 'INT. INDUSTRIAL ARTIST SPACE - DAY')?.id ?? ''
const evictionEvents = compositionData.segments.find((s) => s.sceneId === evictionSceneId)?.events ?? []
const evictionTitle = sceneAnalyses[evictionSceneId]?.title ?? ''
const evictionAction = evictionEvents.find((e) => e.elementType === 'action')
const evictionShot = (frames, chosenId, extra = {}) => ({
  id: 'shot-eviction', title: evictionTitle, direction: evictionAction?.text ?? '', style: 'detailed_pencil',
  framing: 'Wide shot', start: 0, hold: (evictionAction?.durationMs ?? 0) / 1000, timingStatus: 'resolved',
  sourceText: evictionAction?.text ?? '', frames, chosenId, ...extra,
})
const evictionFrames = [
  { id: 'frame-1', url: madisonFigure, imageState: 'ready', review: 'reviewed', canChoose: true },
  { id: 'frame-2', url: madisonFigure, imageState: 'ready', review: 'unreviewed', canChoose: true },
]
const evictionPlan = {
  summary: evictionTitle, warnings: [],
  shots: evictionEvents.slice(0, 3).map((e, i) => ({
    title: `${evictionTitle} ${i + 1}`, intent: '', direction: e.text, framing: ['Wide shot', 'Medium shot', 'Close-up'][i],
    startMs: evictionEvents.slice(0, i).reduce((t, x) => t + (x.durationMs ?? 0), 0), durationMs: e.durationMs ?? 0,
    continuity: '', beatIndices: [], sourceEventIds: [e.elementId], proposals: [],
  })),
}

// The remaining additions since catalog 0.18.0, under the same rule as the
// builder block above. Captured where a capture exists: Desmond's Apartment
// (locations.json, location-analyses.json), the eviction scene's chain and lock
// (its captured action text), the voice languages (voices.json). Refusal and
// unavailable-command text is the engine's and the app's own wording
// (khaos-manager cmd/khaosd/scene_read_views.go:159,196; khaos-app
// src/ui/shell/Shell.svelte:502,511). Counts, ids, review and job states are a
// declared state matrix. Place art is the kit's cover placeholder; object art is
// the figure placeholder. Place and object direction text has no capture, so the
// briefs stay empty: a gap, reported.
const apartment = locationsData.find((l) => l.name === "Desmond's Apartment")
const apartmentAnalysis = locationAnalyses["Desmond's Apartment"]
const emptyPlaceBrief = { spatialDescription: '', fixedFeatures: [], dressing: '', lighting: '', unknowns: [] }
const emptyObjectBrief = { form: '', materials: '', distinguishingDetails: [], state: '', authoredScale: '', unknowns: [] }
const artworkCandidate = (prefix, id, label, review, selected, imageUrl) => ({
  label, selected,
  images: [{ id: `${id}-page`, label, imageUrl }],
  revision: { id, designId: `${prefix}-main`, name: label, createdAt: '2026-10-20T00:00:00Z', review: { state: review, notes: '' }, pages: [{ purpose: 'referenceSheet', referenceId: `${id}-page` }] },
})
const placeWorkspace = {
  locationId: apartment?.id ?? '', name: "Desmond's Apartment", draft: { id: 'apartment-draft' },
  preparation: { summary: apartmentAnalysis?.summary ?? '', atmosphere: typeof apartmentAnalysis?.mood === 'string' ? apartmentAnalysis.mood : '', evidence: [], changes: [] },
  references: [], styleReferences: [], candidates: [], jobs: [], generationReady: true, generationReason: '', hasActiveJobs: false,
}
const objectWorkspace = {
  objectId: 'object-chain-and-lock', name: 'Chain and lock', draft: { id: 'chain-draft' },
  preparation: { summary: evictionAction?.text ?? '', atmosphere: '', evidence: [], changes: [] },
  references: [], styleReferences: [], candidates: [], jobs: [], generationReady: true, generationReason: '', hasActiveJobs: false,
}
const objectFigure = demoFigureFor({})
const artworkStates = (workspace, brief, prefix, imageUrl) => [
  { label: 'Direction for a captured subject', props: { workspace, brief } },
  { label: 'Generating', props: { workspace: { ...workspace, hasActiveJobs: true, jobs: [{ id: `${prefix}-job-1`, requestId: `${prefix}-request-1`, state: 'running', publication: 'pending', revisionId: '', error: '' }] }, brief, generationRequestId: `${prefix}-request-1`, busy: true } },
  { label: 'Version ready to review', props: { workspace: { ...workspace, candidates: [artworkCandidate(prefix, `${prefix}-2`, 'Version 2', 'unreviewed', false, imageUrl), artworkCandidate(prefix, `${prefix}-1`, 'Version 1', 'reviewed', true, imageUrl)], jobs: [{ id: `${prefix}-job-2`, requestId: `${prefix}-request-2`, state: 'succeeded', publication: 'saved', revisionId: `${prefix}-2`, error: '' }] }, brief, candidateId: `${prefix}-1`, generationRequestId: `${prefix}-request-2`, imageURLs: { [`${prefix}-1-page`]: imageUrl, [`${prefix}-2-page`]: imageUrl }, mediaUrl: imageUrl } },
  { label: 'Unsaved direction', props: { workspace: { ...workspace, candidates: [artworkCandidate(prefix, `${prefix}-1`, 'Version 1', 'reviewed', true, imageUrl)] }, brief, candidateId: `${prefix}-1`, imageURLs: { [`${prefix}-1-page`]: imageUrl }, mediaUrl: imageUrl, dirty: true } },
  { label: 'Not ready to generate', props: { workspace: { ...workspace, generationReady: false }, brief } },
]
const voiceLanguages = [...new Set(voicesData.map((v) => v.language).filter(Boolean))]
const sceneWorkflow = (state, counts, resume) => ({ id: `workflow-${state}`, state, counts, resume })
const unavailableCommands = [
  ...paletteCommands,
  { id: 'place.new', label: 'New Place', group: 'Place', icon: 'map-pin', disabledReason: 'The story is being written' },
  { id: 'character.new', label: 'New Character', group: 'Character', icon: 'user-plus', disabledReason: 'A character is being written' },
]

// The fixture registry — one entry per component the library exports. (It used
// to say "one entry per fixture in ../fixtures/"; there is no such directory
// and there has not been one for some time.) Each entry carries `examples`: a
// populated state and an empty state, so the catalog demonstrates both, not
// just the happy path.
//
// `npm run check-catalog` fails if an export has no entry here. This is the
// library's only component surface (D61) — where a component is exercised on a
// real device against real data — so an export missing from here cannot be
// playtested at all, and its `section`/`group` must be one the registry below
// declares and labels (`npm run check-taxonomy`).

// The catalog ships with the library (a Pages build on each lib-* tag), so it
// reports the library's version, read from the root package.json rather than
// restated here — a restated constant is one a release forgets to bump.
export const APP_VERSION = libraryVersion

// The engine plate's real component list, from a captured `/api/health`.
//
// This replaces a hand-maintained `DAEMON_VERSION` constant that had gone stale
// twice in one day — 0.4.11 while the daemon ran 0.6.1, then 0.6.1 while it ran
// 0.6.5. A constant nobody fetches is only ever as current as the last person to
// notice, which is not a property worth keeping when the daemon will tell us.
//
// It also stops the catalog demonstrating the WRONG path. The engine plate (EngineDetails)
// takes an `engine.components` list (#17) and maps the three legacy fields onto it for
// backwards compatibility; the fixture once fed it the legacy shape, so the only thing on
// display was the compatibility path.
//
// `{ name, version }` where a version exists, `{ name, status }` where it does
// not — which is the component's own contract for the difference. Every tool
// reports a semver as of khaosd 0.6.5; `git` and `ollama` were presence-only
// when #17 was written, so the status branch is no longer exercised by the real
// payload and is kept honest by the fixture below rather than by accident.
const engineComponents = [
  { name: 'Catalog', version: APP_VERSION },
  { name: 'khaosd', version: engineData.daemonVersion },
  ...engineData.tools.map((t) =>
    t.semver ? { name: t.id, version: t.semver } : { name: t.id, status: t.available ? 'present' : '—' },
  ),
]

// THE UPDATE VERDICTS, which the plate could render since #151 and which no
// fixture exercised — so the catalog demonstrated the plate with every verdict
// absent, and #156 was found in khaos-app's window instead of in this one. A
// prop branch with no fixture is a branch the catalog passes over; that is the
// same shape as #109's tri-state note above.
//
// PROVENANCE: the four labels are khaos-app's own, measured against a running
// khaosd and reported on #156 with their character counts. Same basis as the
// `routes` fixture below — real strings from a real daemon relayed by the lead
// who measured them, which is D62's illustrative exception with its second
// condition met. Nothing here is invented wording.
//
// The point of the pairing: rows 1-2 are what a host ships TODAY, label-only,
// and the long one is the case that eats the row. Rows 3-4 pass `detail`, so
// the label can be a word while the full verdict stays the accessible name and
// the hover text. Read them together to see what `detail` buys.
const engineComponentsWithVerdicts = [
  { name: 'Catalog', version: APP_VERSION, update: { label: 'Up to date', tone: 'success' } },
  {
    name: 'khaosd',
    version: engineData.daemonVersion,
    // 36 characters against a 177px plate. No `detail`, so this is the state
    // #156 reported: the badge cannot shrink, so the VERSION disappears.
    update: { label: 'Version 0.24.1 could not be compared', tone: 'neutral' },
  },
  {
    name: 'khaos-tools',
    version: '0.24.1',
    update: { label: 'Behind', tone: 'warning', detail: 'Update available — 0.19.0' },
  },
  {
    name: 'khaos-wfl',
    version: '0.9.0',
    update: { label: 'Unlisted', tone: 'neutral', detail: 'Not in the update feed' },
  },
]

// MetaStrip's run is the metadata under a player's stage, so its values are
// read out of the same capture StoryPlayer's fixture plays: the first scene of
// the composition, the character who speaks in it, and a transport readout at
// the 44s mark StoryPlayer's "Playing" example sits at. Nothing here is typed
// in by hand — the real-data rule, and D62's illustrative exception does not
// reach it (that is scoped to state matrices; this is content).
const openingSegment = compositionData.segments[0]
// `?.` because a segment that opens on action carries no speaker. `text` is a
// required string, so an absent one would feed `undefined` into it and render
// an empty item — the capture's gap, silently wearing the component's face.
// Today's capture yields MADISON; `metaItems` below drops the row instead if a
// future capture does not, which reports the gap by omission rather than
// papering over it with invented prose.
const openingSpeaker = openingSegment.events.find((e) => e.characterName)?.characterName

/** Drops any MetaStrip item whose text the capture did not supply. */
const metaItems = (...items) => items.filter((i) => i.text)
const storyDuration = compositionData.segments.reduce((total, s) => total + (s.durationMs ?? 0) / 1000, 0)

/** `h:mm:ss`, or `m:ss` under an hour — what a transport readout shows. */
const timecode = (seconds) => {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  const pad = (n) => String(n).padStart(2, '0')
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`
}

// A captured scene read's lines (data/scene-read.json). Its StoryPlayer segment is gone: the read
// is khaosd's, and an example whose subject is a recording may not render on a reshaped read (frame
// §2c). The Waveform example reads readSeconds.
const peakSeconds = (peaks) => (peaks.length * peaks.samples_per_pixel) / peaks.sample_rate
const readLines = sceneReadData.read.lines
const readEndMs = readLines.at(-1).startMs + readLines.at(-1).durationMs
const readSeconds = readEndMs / 1000

// The launcher with its engine and routing ready. Shared by every example so
// they differ only in their stories and their setup path.
const welcomeReady = {
  engine: { state: 'ready', components: engineComponents },
  routes: [{ capability: 'analysis.text', label: 'Analysis', provider: 'openrouter', model: 'deepseek/deepseek-v4.1-flash' }],
}

// The launcher's stories: Khaos Engine's captured story-list entry, then an illustrative one
// (D62) built from it, with the id, title and extraction replaced: a failed extraction is a
// state the capture cannot reach.
const welcomeProjects = [
  engineStoryEntry,
  { ...engineStoryEntry, storyId: 'story_01KJXE766HRM6GHX5ECDDZVWDH', title: 'Heart of an Indie', extraction: { ...engineStoryEntry.extraction, state: 'failed' } },
]
const welcomeHandlers = { onImport: () => {}, onOpen: () => {}, onSettings: () => {}, onRefresh: () => {}, onOpenProject: () => {}, onRemoveProject: () => {} }
// What the setup path changes on the launcher, as Khaos App passes it
// (khaos-app src/ui/App.svelte:975-1003): the on-device engines only on
// Advanced, and Clone only with Git sync. On-device engines are khaosd's
// captured services. Project history once offered a card's "initialise a
// repo"; the card reads Engine's entry, which carries no git state (D109).
const welcomeFor = (path, { gitSync = false } = {}) => ({
  ...(path === 'advanced' ? { services: servicesData } : {}),
  clone: gitSync,
  ...(gitSync ? { onClone: () => {} } : {}),
})

// T1's shared panes (catalog app-coverage plan). Stale reasons are khaosd's, captured
// in staleness.json; the playback event is the eviction scene's first line from
// composition.json. A provider's failure diagnostic and image bytes have no capture,
// so those two are declared illustrative (D62): their shapes are khaosd's, their
// values are not measurements.
const staleCharacter = stalenessData.characters.find((c) => c.state === 'stale')
const evictionSegment = compositionData.segments.find((s) => s.sceneId === evictionSceneId)
const evictionLine = evictionSegment?.events.find((e) => e.elementType === 'dialogue')
const evictionSpeaker = charactersData.find((c) => c.id === evictionLine?.characterId)
const evictionPlayback = (audio) => ({ kind: 'scene', timing: audio ? 'read' : 'estimated', reads: audio ? [{ id: 'read-1', chosen: true }] : [], audio })
const namedPlace = locationsData.find((l) => l.mentionedSceneIds?.length) ?? null
const madisonLine = (() => {
  const d = dialoguesData.find((x) => x.character === 'Madison') ?? dialoguesData[0]
  return { element_id: d.element_id, text: d.text, parenthetical: d.parenthetical, scene_id: d.scene_id, scene_slugline: d.scene_slugline }
})()
const sceneReadTakes = sceneReadData.take ? [{ id: sceneReadData.take.id, label: sceneReadData.take.label, voiceName: '' }] : []
const illustrativeFailure = {
  id: 'gen_illustrative',
  error: 'the provider refused the request',
  provider: { provider: 'gemini', model: 'gemini-tts', profile: 'default' },
  providerDiagnostic: { operation: 'synthesize', httpStatus: 429, message: 'Resource has been exhausted', requestId: 'req_illustrative', truncated: false, expiresAt: '2026-10-28T00:00:00Z', responseBody: '{"error":{"code":429,"status":"RESOURCE_EXHAUSTED"}}' },
}

// The Characters destination's panes (catalog app-coverage plan, T2), on Madison as khaosd
// serves her (characters-destination.json): her row, her recordings and her mentions, verbatim.
// Her analysis is Khaos Engine's (below). The stranded mentions are illustrative: khaosd answers
// them when an alias is removed, and a capture would have to remove one. They are built from her
// captured "Madi" lines, so the words are the script's.
const madisonRow = charactersDestination.characters.find((c) => c.id === charactersDestination.focus.id)
const madisonMentions = charactersDestination.focus.mentions
const madiLines = (madisonMentions.find((m) => m.wording === 'Madi')?.occurrences ?? []).slice(0, 3)
const madisonCast = castingData.find((c) => c.characterId === madisonRow?.id)
const castableVoices = castingData.map((c) => ({ profileId: c.voiceProfileId, name: c.voiceProfileName }))
const castReadiness = Object.fromEntries([
  [NARRATOR, { state: 'missing', label: 'No narrator voice selected' }],
  ...charactersDestination.characters.map((c) => {
    const cast = castingData.find((k) => k.characterId === c.id)
    return [c.id, cast ? { state: 'ready', label: cast.voiceProfileName } : { state: 'missing', label: 'No voice assigned' }]
  }),
])
const characterStandings = Object.fromEntries(stalenessData.characters.map((c) => [c.entity_id, { state: c.state }]))
const storyScenes = scenesData.map((sc) => ({ id: sc.id, index: sc.number - 1, slugline: sc.slugline }))
// The Characters table, inspector and detail draw Khaos Engine's characters (B3): the
// `GET /v0/stories/{id}/characters` Rows (engine-v0/characters.json) and Madison's
// `GET /v0/stories/{id}/characters/{characterId}` item (engine-v0/character-items.json), her
// `graph_context` among it. Engine serves no voice, recording, headshot, line list or mention
// group, so the captured examples show none of them.
const engineCharacterRows = engineCharacters.characters
const engineMadisonItem = engineCharacterItems.find((c) => c.name === 'MADISON') ?? null
// ILLUSTRATIVE (D62, as D74 widened it): khaosd's captured voice readiness, standings and cast
// (casting.json, staleness.json) put on Engine's Rows, each found by the character's name, which
// both captures share. Engine serves none of them; a host that reads them from khaosd passes them.
/** @param {Record<string, unknown>} byKhaosdId */
const onEngineIds = (byKhaosdId) => {
  const khaosdId = new Map(charactersDestination.characters.map((c) => [c.name.toUpperCase(), c.id]))
  return Object.fromEntries([
    ...(NARRATOR in byKhaosdId ? [[NARRATOR, byKhaosdId[NARRATOR]]] : []),
    ...engineCharacterRows.flatMap((r) => {
      const id = khaosdId.get(r.name.toUpperCase())
      return id && id in byKhaosdId ? [[r.id, byKhaosdId[id]]] : []
    }),
  ])
}
const engineCastReadiness = onEngineIds(castReadiness)
const engineCharacterStandings = onEngineIds(characterStandings)
// The story's scenes as SceneRef (`{id, index, heading}`), for the illustrative mention lines'
// headings: khaosd's, because the mention lines are khaosd's.
const mentionScenes = storyScenes.map((sc) => ({ id: sc.id, index: sc.index, heading: sc.slugline }))
// Madison's analysis is Khaos Engine's (engine-v0/analysis.json, `GET /v0/stories/{id}/analysis`,
// her `characters[]` entry): the `analysis` and the `madeBy` beside it. Engine's capture holds no
// standing for a character, so an example labelled as its capture shows none.
const engineMadison = engineAnalysis.characters.find((c) => c.name === 'MADISON')
// khaosd's captured standing of Madison's analysis (staleness.json): stale, because khaosd's
// analysis predates its fingerprints. It describes khaosd's analysis, not Engine's.
const khaosdMadisonStanding = stalenessData.characters.find((c) => c.entity_id === madisonRow?.id)
// Madison's detail as Engine serves it: her item and her analysis, with its `madeBy`. No
// standing is passed: Engine's capture holds none.
const engineMadisonDetail = {
  character: engineMadisonItem,
  detail: { kind: 'loaded', analysis: engineMadison?.analysis ?? null, madeBy: engineMadison?.madeBy ?? null },
}
// ILLUSTRATIVE (D62, as D74 widened it), and every CharacterDetail example that spreads it: it
// mixes sources. Engine's: the item and the analysis with its `madeBy`. NOT Engine's: the
// story's scenes, the lines and the recordings, which are khaosd's captures
// (characters-destination.json, scenes.json, dialogues.json), and the images and portrait, which
// are the catalog's illustrative figure.
const madisonDetail = {
  character: engineMadisonItem,
  scenes: mentionScenes,
  dialogues: { kind: 'loaded', lines: dialoguesData.filter((l) => l.character === 'Madison') },
  detail: { kind: 'loaded', analysis: engineMadison?.analysis ?? null, madeBy: engineMadison?.madeBy ?? null },
  images: { kind: 'loaded', rows: [{ referenceId: 'ref-front', label: 'Front' }] },
  imageUrls: { 'ref-front': madisonFigure },
  recordings: { kind: 'loaded', recordings: charactersDestination.focus.recordings },
  portrait: madisonFigure,
  onBuildAppearance: () => {},
}
// The engine's voice briefs for Madison and the narrator, captured from khaosd (voice-briefs.json).
const madisonBrief = /** @type {const} */ ({ kind: 'ready', brief: voiceBriefs.madison })
const narratorBrief = /** @type {const} */ ({ kind: 'ready', brief: voiceBriefs.narrator })
// KR1 (#199): Madison's brief as Engine's facts, from her captured Engine analysis
// (engine-v0/analysis.json, `casting`), mapped the way a host maps it: each trait's value, basis and
// scene labels, the labels numbered through the analysis's own `_scenes`. "Not stated" is the
// value and carries no basis or scenes (design §A2.1). The scene hrefs are ILLUSTRATIVE.
const engineCasting = engineMadison?.analysis.casting
const engineSceneRefs = (/** @type {readonly string[] | undefined} */ labels) =>
  (labels ?? []).map((l) => engineMadison?.analysis._scenes?.[l]?.number).filter((n) => typeof n === 'number').map((n) => ({ n, href: `#scene-${n}` }))
const engineTrait = (/** @type {string} */ label, /** @type {{ value: string, basis?: string, scenes?: string[] } | undefined} */ t) =>
  !t ? [] : t.value === 'not stated' ? [{ label, value: 'Not stated' }] : [{ label, value: t.value, basis: t.basis, scenes: engineSceneRefs(t.scenes) }]
const engineFactsBrief = /** @type {const} */ ({
  kind: 'ready',
  brief: {
    speaks: true,
    facts: [
      ...engineTrait('Gender', engineCasting?.demographics?.gender),
      ...engineTrait('Age', engineCasting?.demographics?.age),
      ...['register', 'pace', 'energy', 'talks'].filter((k) => engineCasting?.voice_profile?.[k]).map((k) => ({ label: k[0].toUpperCase() + k.slice(1), value: engineCasting.voice_profile[k] })),
      ...engineTrait('Accent', engineCasting?.voice_profile?.accent),
      ...(engineCasting?.voice?.manner ? [{ label: 'Voice', value: engineCasting.voice.manner }] : []),
      ...(engineCasting?.voice_profile?.design_note ? [{ label: 'Design note', value: engineCasting.voice_profile.design_note }] : []),
    ],
    auditionLines: engineCasting?.voice_profile?.audition_lines ?? [],
    suggested: (engineCasting?.voice_profile?.suggested ?? []).map((x) => ({ detail: x.detail, restsOn: x.rests_on })),
  },
})
// Madison's inspector as Engine serves it: her item, and the item's `graph_context` for Appears with.
const engineMadisonSide = {
  character: engineMadisonItem,
  graphContext: engineMadisonItem?.graph_context ?? null,
  deletable: false,
}
// ILLUSTRATIVE (D62, as D74 widened it): every captured character is `origin: 'parsed'` with an
// empty `absorbed` (#125, #126, #129), so "Added" (#143) and "Merged in" are drawn from captured
// records with one field replaced. Madison's item, as a character a person added, in review or by
// hand; Madison's item, with two captured characters' `{id, name}` merged into her; and Madison's
// Row, as a character a person added.
const absorbedIntoMadison = ['JASON', 'DESMOND'].flatMap((name) => engineCharacterItems.filter((c) => c.name === name).map((c) => ({ id: c.id, name: c.name })))
const personMadisonSide = { ...engineMadisonSide, character: engineMadisonItem && { ...engineMadisonItem, origin: 'person' } }
const mergedMadisonSide = { ...engineMadisonSide, character: engineMadisonItem && { ...engineMadisonItem, absorbed: absorbedIntoMadison } }
// ILLUSTRATIVE (D62, as D74 widened it): none of the 27 captured items lists its own name among its
// aliases, so Madison's item with her name put first. The tokens show the list as sent (#112, D-12).
const ownNameMadisonSide = { ...engineMadisonSide, character: engineMadisonItem && { ...engineMadisonItem, aliases: [engineMadisonItem.name, ...engineMadisonItem.aliases] } }
const personCharacterRows = engineCharacterRows.map((r) => (r.id === engineMadisonItem?.id ? { ...r, origin: 'person' } : r))
// ILLUSTRATIVE (D62, as D74 widened it), and every CharacterSide example that spreads it: Engine's
// item and `graph_context`, with khaosd's captured cast, castable voices and mentions
// (casting.json, characters-destination.json) and the catalog's illustrative headshot.
const madisonSide = {
  ...engineMadisonSide,
  portrait: madisonFigure,
  castable: castableVoices,
  castLabel: madisonCast?.voiceProfileName ?? 'Not cast',
  cast: Boolean(madisonCast),
  characters: charactersDestination.characters,
  mentions: { kind: 'loaded', mentions: madisonMentions },
  onCast: () => {}, onDesignVoice: () => {}, onAddAlias: () => {}, onRemoveAlias: () => {}, onSelectMention: () => {},
}
const characterPanes = [
  {
    id: 'character-analysis', name: 'CharacterAnalysis', kind: 'component', section: 'screens', group: 'characters', component: CharacterAnalysis,
    examples: [
      { label: 'MADISON (Engine capture)', props: { analysis: engineMadison?.analysis, madeBy: engineMadison?.madeBy } },
      // ILLUSTRATIVE (D62, as D74 widened it): every character in Engine's capture carries a
      // `madeBy`, so a host that passes none is shown by leaving it out: no Made by section.
      // The analysis is Engine's capture.
      { label: 'No madeBy (illustrative)', props: { analysis: engineMadison?.analysis } },
      { label: 'Empty', props: { analysis: { story: {}, casting: {} } } },
    ],
  },
  {
    id: 'character-recordings', name: 'CharacterRecordings', kind: 'component', section: 'screens', group: 'characters', component: CharacterRecordings,
    examples: [
      { label: 'Madison (captured)', props: { read: { kind: 'loaded', recordings: charactersDestination.focus.recordings }, characterName: 'Madison', onRevealRecording: () => {} } },
      { label: 'Reading', props: { read: { kind: 'loading' }, characterName: 'Madison' } },
      { label: 'Read failed', props: { read: { kind: 'failed', message: 'NOT_FOUND: character not in project' }, characterName: 'Madison' } },
      { label: 'Empty', props: { read: { kind: 'loaded', recordings: [] }, characterName: 'Madison' } },
    ],
  },
  {
    id: 'character-mentions', name: 'CharacterMentions', kind: 'component', section: 'screens', group: 'characters', component: CharacterMentions,
    examples: [
      { label: 'Madison (captured)', props: { read: { kind: 'loaded', mentions: madisonMentions }, characterName: 'Madison', selected: madisonMentions[0]?.wording ?? null, onselect: () => {} } },
      { label: 'Reading', props: { read: { kind: 'loading' }, characterName: 'Madison' } },
      { label: 'Read failed', props: { read: { kind: 'failed', message: 'NOT_FOUND: no such package' }, characterName: 'Madison' } },
      { label: 'Empty', props: { read: { kind: 'loaded', mentions: [] }, characterName: 'Madison' } },
    ],
  },
  {
    id: 'character-aliases', name: 'CharacterAliases', kind: 'component', section: 'screens', group: 'characters', component: CharacterAliases,
    examples: [
      { label: 'Madison (captured)', props: { character: madisonRow, characters: charactersDestination.characters } },
      { label: 'Removed alias (illustrative)', props: {
        character: madisonRow, characters: charactersDestination.characters,
        stranded: { characterId: madisonRow?.id ?? '', characterName: madisonRow?.name ?? '', alias: 'Madi', mentions: madiLines.map((l) => ({ id: l.referenceId, name: 'Madi', sceneId: l.sceneId, lineNumber: l.lineNumber, lineText: l.lineText })) },
        sceneNumber: (id) => scenesData.find((sc) => sc.id === id)?.number ?? null,
      } },
      { label: 'Writing', props: { character: madisonRow, characters: charactersDestination.characters, busy: true } },
      { label: 'Empty', props: { character: { id: 'character_empty', name: 'ALMA' } } },
    ],
  },
  {
    // Engine's captured Rows (engine-v0/characters.json). The voice and appearance example is
    // illustrative: khaosd's cast (casting.json) and standings (staleness.json) on Engine's Rows by
    // name (onEngineIds). Voice readiness needs the voices' lock state, which has no capture: a
    // cast voice reads as ready there. Madison's headshot is the illustrative figure (D62).
    // Engine serves no standing and no cast, so the Engine capture draws no An column and no
    // Narrator row (#139, #111); the examples of a host that casts pass `narratorCast`.
    id: 'character-table', name: 'CharacterTable', kind: 'component', section: 'screens', group: 'characters', component: CharacterTable,
    examples: [
      { label: 'Engine capture', props: { characters: engineCharacterRows, onselect: () => {} } },
      { label: 'Madison, added by a person (illustrative)', props: { characters: personCharacterRows, onselect: () => {} } },
      { label: 'Cast, standings and appearance, selected (illustrative)', props: {
        characters: engineCharacterRows, castings: castingData, narratorCast: 'Not set', readiness: engineCastReadiness, standings: engineCharacterStandings,
        appearance: { [engineMadisonItem?.id ?? '']: 'portrait' }, portraits: { [engineMadisonItem?.id ?? '']: madisonFigure }, selected: engineMadisonItem?.id ?? '', onselect: () => {},
      } },
      // A host that casts passes `narratorCast` (#111), so the Narrator row is drawn while it reads the cast.
      { label: 'Reading the cast', props: { characters: engineCharacterRows, castings: null, narratorCast: '' } },
      { label: 'Empty', props: { characters: [], castings: [] } },
      { label: 'Reading', props: { characters: [], castings: [], status: { kind: 'loading' } } },
      // khaos-app: a failed story read (ATLAS_READ_FAILED on Brick & Steel) once read as an empty story. The message is illustrative.
      { label: 'Read failed (illustrative message)', props: { characters: [], castings: [], status: { kind: 'failed', message: 'Khaos couldn’t read this story.' }, onretry: () => {} } },
    ],
  },
  {
    // Madison's item and analysis, Engine's; the illustrative examples add khaosd's captured lines
    // (dialogues.json), recordings and mention lines: see madisonDetail, which says what is whose.
    // Images have no capture: the illustrative figure stands in (D62).
    id: 'character-detail', name: 'CharacterDetail', kind: 'component', section: 'screens', group: 'characters', component: CharacterDetail,
    examples: [
      { label: 'MADISON (Engine capture)', props: { ...engineMadisonDetail, onview: () => {} } },
      { label: 'Madison with lines, images and recordings (illustrative: khaosd lines)', props: { ...madisonDetail, onSelectLine: () => {}, onview: () => {} } },
      // ILLUSTRATIVE, as madisonDetail is, and the standing is NOT Engine's either: it is khaosd's
      // captured standing of Madison (staleness.json), stale for khaosd's analysis. Engine's
      // capture holds no character standing, so no stale state can be drawn from it.
      { label: 'Stale (illustrative: khaosd standing)', props: { ...madisonDetail, standing: khaosdMadisonStanding } },
      { label: 'Mention chosen (illustrative)', props: { ...madisonDetail, mention: madisonMentions[0] ?? null, onClearMention: () => {} } },
      { label: 'Reading the lines (illustrative)', props: { ...madisonDetail, dialogues: { kind: 'loading' } } },
      { label: 'Not analysed yet', props: { ...engineMadisonDetail, detail: { kind: 'idle' } } },
      { label: 'Empty', props: { character: null } },
    ],
  },
  {
    // What a voice is designed from (khaos-manager internal/api/voice_brief.go), captured from khaosd.
    id: 'voice-brief', name: 'VoiceBrief', kind: 'component', section: 'screens', group: 'characters', component: VoiceBrief,
    examples: [
      { label: 'Madison (captured)', props: { name: 'Madison', read: madisonBrief } },
      { label: 'Narrator (captured)', props: { name: 'Narrator', read: narratorBrief } },
      { label: 'In the voice studio: the rest of the brief', props: { name: 'Madison', read: madisonBrief, description: false, linesFrom: 1 } },
      { label: 'The story gives no genre or premise (illustrative)', props: { name: 'Narrator', read: { kind: 'ready', brief: { ...voiceBriefs.narrator, gaps: ['genre', 'premise'] } } } },
      { label: 'No lines (POP, captured)', props: { name: 'POP', read: { kind: 'ready', brief: { speaks: false, description: '', auditionLines: [], suggested: [] } } } },
      { label: 'Reading', props: { name: 'Madison', read: { kind: 'loading' } } },
      { label: 'Could not read (illustrative message)', props: { name: 'Madison', read: { kind: 'failed', message: "Madison hasn't been analysed yet. Choose Analyse Character." } } },
      { label: 'Empty', props: { name: 'Madison', read: { kind: 'ready', brief: { speaks: true, description: '', auditionLines: [], suggested: [] } } } },
      { label: "Engine's facts: MADISON (captured analysis; scene links illustrative)", props: { name: 'MADISON', read: engineFactsBrief } },
      { label: "Engine's facts, lines shown elsewhere (lines: false)", props: { name: 'MADISON', read: engineFactsBrief, lines: false } },
      { label: 'No analysis (design copy)', props: { name: 'MADISON', read: { kind: 'none', message: "The story's analysis doesn't describe MADISON yet, so there's no brief. You can still audition and cast any voice." } } },
    ],
  },
  {
    // Madison's Engine item and its co-appearances (engine-v0/character-items.json); the
    // illustrative examples add khaosd's cast and mentions: see madisonSide. The castable voices
    // are the project's cast voices (casting.json); the line selected is DialogueInspector's fixture.
    id: 'character-side', name: 'CharacterSide', kind: 'component', section: 'screens', group: 'characters', component: CharacterSide,
    examples: [
      { label: 'MADISON (Engine capture)', props: { ...engineMadisonSide } },
      // Separate diagnostic read states, never new fields on the captured character.
      { label: 'Stored voice summary (illustrative; khaosd cast)', props: { ...engineMadisonSide, casting: { state: 'named', voice: madisonCast ? { voiceId: madisonCast.voiceProfileId, name: madisonCast.voiceProfileName, playable: false } : null, castHref: '#cast-workspace' } } },
      { label: 'Summary: reading (diagnostic)', props: { ...engineMadisonSide, casting: { state: 'reading', castHref: '#cast-workspace' } } },
      { label: 'Summary: unknown (diagnostic)', props: { ...engineMadisonSide, casting: { state: 'unknown', castHref: '#cast-workspace' } } },
      { label: 'Summary: not cast (diagnostic)', props: { ...engineMadisonSide, casting: { state: 'notCast', castHref: '#cast-workspace' } } },
      { label: 'Merged in (illustrative)', props: { ...mergedMadisonSide } },
      // #127: the host's own sections, drawn bare after Appears with and before Delete, below
      // Identity's "Merged in". ILLUSTRATIVE: a host's Merge section stands in for Alpine's
      // Relations and Merge, built from the kit's InspectorSection as a host builds it.
      { label: "Host's sections, after Appears with (illustrative)", props: { ...mergedMadisonSide, deletable: true },
        snippets: { sections: [{ component: InspectorSection, props: { title: 'Merge', uiId: 'catalog.host.merge', children: buttonLabel('Merge another character into MADISON.') } }] } },
      { label: 'Added by a person (illustrative)', props: { ...personMadisonSide } },
      { label: 'Her own name among her aliases (illustrative)', props: { ...ownNameMadisonSide } },
      { label: 'Compatibility: Madison with cast, mentions and headshot (illustrative)', props: { ...madisonSide } },
      { label: 'Voice not locked (illustrative)', props: { ...madisonSide, castUnlocked: { name: madisonCast?.voiceProfileName ?? 'Madison', profileId: madisonCast?.voiceProfileId ?? '' } } },
      { label: 'Narrator', props: { narrator: true, castable: castableVoices, narratorLabel: 'Not set', onCast: () => {}, onDesignVoice: () => {} } },
      { label: 'Madison, with her voice brief (illustrative: khaosd brief)', props: { ...madisonSide, voiceBrief: madisonBrief } },
      { label: 'Narrator, with its voice brief (captured)', props: { narrator: true, castable: castableVoices, narratorLabel: 'Not set', onCast: () => {}, onDesignVoice: () => {}, voiceBrief: narratorBrief } },
      // khaos-app#620: the narrator's voice heard in place. The clip is the catalog's bundled
      // audition sample (public/samples/), standing in for a preview khaosd makes; illustrative.
      { label: 'Narrator, preview offered (illustrative)', props: { narrator: true, castable: castableVoices, narratorLabel: 'Ava', narratorPreview: { kind: 'none' }, onPreviewNarrator: () => {}, onCast: () => {}, onDesignVoice: () => {} } },
      { label: 'Narrator, preview playing (illustrative clip)', props: { narrator: true, castable: castableVoices, narratorLabel: 'Ava', narratorPreview: { kind: 'ready', src: 'samples/neutral.m4a' }, onCast: () => {}, onDesignVoice: () => {} } },
      { label: 'A line selected (illustrative)', props: { ...madisonSide },
        snippets: { dialogue: [{ component: DialogueInspector, props: { line: madisonLine, speaker: 'Madison', takesOffered: true, takes: illustrativeTakes } }] } },
      { label: 'Empty', props: { character: null } },
    ],
  },
]

// The Scenes destination's panes (catalog app-coverage plan, T3), on the first scene, "Eviction
// Notice". Its item and analysis are Khaos Engine's (below); the illustrative stale standing is
// khaosd's (staleness.json). The line inspector and the reads are those panes' own fixtures,
// passed as snippets. The one captured read (scene-read.json) is of another scene, so the example
// that shows it says so.
// The scene table is Khaos Engine's (B1, #78): the `GET /v0/stories/{id}/scenes` Rows
// (engine-v0/scenes.json), titled from the `/analysis` body's `scenes`, each standing that row's
// own `state`. Every Row carries `characters` and `lines`, shown under Speakers and Lines. Engine
// sends no read count, so the captured example draws no Read column; the read-just-made example
// passes the host's `reads` and keeps it.
const engineSceneRows = engineScenes.scenes
const engineSceneStandings = Object.fromEntries(engineAnalysis.scenes.map((s) => [s.sceneId, s.state]))
const engineStaleSceneId = engineAnalysis.scenes.find((s) => s.state.state === 'stale')?.sceneId ?? ''
const sceneStandings = Object.fromEntries(stalenessData.scenes.map((s) => [s.scene_id, { state: s.state, reasons: s.reasons, details: s.details }]))
// The scene analysis is Khaos Engine's (engine-v0/analysis.json, `GET /v0/stories/{id}/analysis`):
// its first scene, INT. INDUSTRIAL ARTIST SPACE - DAY, the scene khaosd's capture calls Eviction
// Notice and Engine titles Eviction and a Call for Help, with the `madeBy` beside it. A suggestion
// binds to a character or a place, so Engine's character and location lists name the target.
// Its standing is Engine's own, the entry's `state` (current).
const engineEviction = engineAnalysis.scenes[0]
const engineNames = [...engineCharacters.characters, ...engineLocations.locations]
// The same scene's item (B2): Khaos Engine's `GET /v0/stories/{id}/scenes/{sceneId}`
// (engine-v0/scene-items.json), found by the analysis entry's `sceneId`. Its events are the
// screenplay, and Engine's evidence cites their ids, so an evidence line quotes the event.
const evictionItem = engineSceneItems.find((s) => s.id === engineEviction.sceneId) ?? null
const evictionItemLine = evictionItem?.events.find((e) => e.kind === 'dialogue')
// ILLUSTRATIVE (D62, as D74 widened it): every captured item has events, so the raw-text
// fallback is shown on this item with its events left out. The raw text is its own events' words.
// Engine's analysis cites the events left out, so these examples carry no analysis: its evidence
// would quote raw event ids, a pairing Engine never serves (B2 review, F1).
const evictionNoEvents = evictionItem && { ...evictionItem, events: [] }
const evictionNoEventsDetail = { scene: evictionNoEvents, onselectline: () => {} }
const evictionItemText = (evictionItem?.events ?? []).map((e) => e.text).join('\n\n')
// ILLUSTRATIVE (D62, as D74 widened it): every captured object carries `mentions`, so the
// inspector's object with no count (#124) is shown on this item with its first object's
// `mentions` removed. That object's row shows no count, never 0.
const evictionNoMentions = evictionItem && {
  ...evictionItem,
  objects: evictionItem.objects.map(({ mentions, ...o }, i) => (i === 0 ? o : { ...o, mentions })),
}
// #108, D-10: "Named here" leaves out the heading's own place. The captured items that name a
// place: most name only their own, and one names its own and another.
const ownPlace = /** @param {(typeof engineSceneItems)[number]} s */ (s) => s.locations.some((l) => l.id === s.location?.id)
const onlyOwnPlaceItem = engineSceneItems.find((s) => ownPlace(s) && s.locations.length === 1) ?? null
const otherPlaceItem = engineSceneItems.find((s) => ownPlace(s) && s.locations.length > 1) ?? null
// ILLUSTRATIVE (D62, as D74 widened it): every captured heading names a place, so a heading with
// none is shown on that item with its `location` set to null. Every place it names is listed.
const otherPlaceNoLocation = otherPlaceItem && { ...otherPlaceItem, location: null }
const evictionDetail = {
  scene: evictionItem,
  analysis: engineEviction.analysis,
  madeBy: engineEviction.madeBy,
  names: engineNames,
  standing: engineEviction.state,
  onselectline: () => {},
}
const scenePanes = [
  {
    id: 'scene-table', name: 'SceneTable', kind: 'component', section: 'screens', group: 'scenes', component: SceneTable,
    examples: [
      { label: 'Scenes and standings (captured)', props: { scenes: engineSceneRows, analysisScenes: engineAnalysis.scenes, standings: engineSceneStandings, onselect: () => {} } },
      { label: 'Selected, a read just made', props: { scenes: engineSceneRows, analysisScenes: engineAnalysis.scenes, standings: engineSceneStandings, selected: engineStaleSceneId, reads: { [engineStaleSceneId]: 1 }, onselect: () => {} } },
      { label: 'Empty', props: { scenes: [] } },
      { label: 'Reading', props: { scenes: [], status: { kind: 'loading' } } },
      // khaos-app: a failed story read (ATLAS_READ_FAILED on Brick & Steel) once read as an empty story. The message is illustrative.
      { label: 'Read failed (illustrative message)', props: { scenes: [], status: { kind: 'failed', message: 'Khaos couldn’t read this story.' }, onretry: () => {} } },
    ],
  },
  {
    id: 'scene-analysis', name: 'SceneAnalysis', kind: 'component', section: 'screens', group: 'scenes', component: SceneAnalysis,
    examples: [
      { label: 'Eviction and a Call for Help (Engine capture)', props: { analysis: engineEviction.analysis, events: evictionItem?.events ?? [], madeBy: engineEviction.madeBy, names: engineNames, standing: engineEviction.state } },
      // ILLUSTRATIVE (D62, as D74 widened it): every scene in Engine's capture is current, so no
      // Engine standing is stale. The analysis, `madeBy` and names are Engine's; the standing is
      // NOT: it is khaosd's captured standing of this same scene (staleness.json), which khaosd
      // marks stale and Engine's capture marks current.
      { label: 'Stale (illustrative: khaosd standing)', props: { analysis: engineEviction.analysis, events: evictionItem?.events ?? [], madeBy: engineEviction.madeBy, names: engineNames, standing: sceneStandings[scenesDestination.focus.id] } },
      // ILLUSTRATIVE (D62, as D74 widened it): every scene in Engine's capture carries a
      // `madeBy`, so a host that passes none is shown by leaving it out: no Made by section.
      // Everything else is Engine's capture, the standing included.
      { label: 'No madeBy (illustrative)', props: { analysis: engineEviction.analysis, events: evictionItem?.events ?? [], names: engineNames, standing: engineEviction.state } },
      { label: 'Refused (illustrative)', props: { analysis: null, standing: { state: 'none', refusal: 'scene 2 is not analysed: the nth scene process is not approved; scene analysis stops after scene 1' } } },
      { label: 'Empty', props: { analysis: null } },
    ],
  },
  {
    id: 'scene-detail', name: 'SceneDetail', kind: 'component', section: 'screens', group: 'scenes', component: SceneDetail,
    examples: [
      { label: 'Eviction and a Call for Help (Engine capture)', props: { ...evictionDetail, selectedLine: evictionItemLine?.id ?? '' } },
      // "A read open" is hidden (frame §2c): its read pane is a recording, which has no Engine source.
      { label: 'No events (illustrative)', props: { ...evictionNoEventsDetail, sceneText: { kind: 'text', text: evictionItemText } } },
      { label: 'Reading the text (illustrative)', props: { ...evictionNoEventsDetail, sceneText: { kind: 'loading' } } },
      { label: 'Empty', props: { scene: null } },
    ],
  },
  {
    id: 'scene-side', name: 'SceneSide', kind: 'component', section: 'screens', group: 'scenes', component: SceneSide,
    examples: [
      { label: "With reads (another scene's captured read)", props: { scene: evictionItem },
        snippets: { reads: [{ component: SceneReads, props: { sceneHeading: sceneReadData.sceneHeading, takes: sceneReadTakes, chosenId: sceneReadTakes[0]?.id ?? '', canDownload: true, narrator: { status: 'usable' }, skipped: [] } }] } },
      { label: 'Eviction and a Call for Help (Engine capture)', props: { scene: evictionItem } },
      { label: 'An object with no mention count (illustrative)', props: { scene: evictionNoMentions } },
      { label: 'Names only its own place (Engine capture)', props: { scene: onlyOwnPlaceItem } },
      { label: 'Names a place besides its own (Engine capture)', props: { scene: otherPlaceItem } },
      { label: 'A heading with no place (illustrative)', props: { scene: otherPlaceNoLocation } },
      { label: 'A line selected', props: { scene: evictionItem },
        snippets: { line: [{ component: LineInspector, props: { event: evictionAction ? { elementType: 'action', text: evictionAction.text } : null, backLabel: 'Back to the scene' } }] } },
      { label: 'Empty', props: { scene: null } },
    ],
  },
]

// The Places and Objects destinations' panes (catalog app-coverage plan, T4), on Broken in 4
// Places. The place table and the place's detail are Khaos Engine's capture (enginePlaceItem,
// below). As khaosd serves it: the object rows and the place's khaosd row, used by the design
// and identity panes (scenes-destination.json), and the project's headings for the place with
// the most scenes (places-destination.json). The project has no heading decisions yet, so the
// merge and kept-apart examples are built from its captured headings, and say so; designs have
// no capture and use the illustrative figures the workbench fixtures use (D62).
const placeRecords = scenesDestination.locations
const objectRecords = scenesDestination.objects
const focusPlace = placeRecords.find((p) => p.id === placesDestination.focus.id) ?? null
const placeStandings = Object.fromEntries(stalenessData.locations.map((l) => [l.entity_id, { state: l.state, reasons: l.reasons, details: l.details }]))
const placeHeadings = placesDestination.headings
const focusHeadings = placeHeadings.occurrences.filter((o) => o.locationId === placesDestination.focus.id)
const otherHeadings = placeHeadings.occurrences.filter((o) => o.locationId !== placesDestination.focus.id)
const headingDecision = (state, seq, canonical, retired) => ({
  state, decisionSeq: seq, inEffect: true, sourceHash: canonical.sourceHash,
  canonicalId: canonical.locationId, retiredId: retired.locationId,
  canonical: canonical.evidence, retired: retired.evidence,
})
const decidedHeadings = focusHeadings[0] && otherHeadings[1] ? {
  sourceHash: placeHeadings.sourceHash,
  occurrences: placeHeadings.occurrences,
  decisions: [
    headingDecision('merged', 1, focusHeadings[0], otherHeadings[0]),
    headingDecision('declaredDifferent', 2, focusHeadings[0], otherHeadings[1]),
  ],
} : placeHeadings
// The story-wide analyses (khaos.machine docs/designs/2026-10-24-stage3-analysis-display.md, item 4),
// b4p's, verbatim. Filed under drafts until Khaos App renders the Overview.
// Readiness variants on b4p's answer: one refused scene, and two voices needing attention.
const readinessRefused = { ...readingReadiness, scenes: [{ ...readingReadiness.scenes[0], ready: false, refusal: 'character_01M5MJB4BP has no locked voice', lines: 0, newHosted: 0 }, ...readingReadiness.scenes.slice(1)], totals: { ...readingReadiness.totals, ready: readingReadiness.totals.ready - 1, refused: 1 } }
const readinessVoices = { ...readingReadiness, voices: readingReadiness.voices.map((v, i) => (i === 0 ? { ...v, locked: false } : i === 1 ? { ...v, providerAvailable: false, problem: 'the speech provider is not set up' } : v)) }
const structureBase = {
  presets: [{ value: 'studio', label: 'Studio' }, { value: '1br1ba', label: '1 bed, 1 bath' }, { value: '2br1ba', label: '2 bed, 1 bath' }, { value: '3br2ba', label: '3 bed, 2 bath' }],
  places: ['apartment', 'brownstone', 'house'],
  kinds: ['living', 'dining', 'kitchen', 'bathroom', 'bedroom', 'room', 'hall', 'closet', 'stoop', 'sidewalk', 'street', 'balcony'],
}
const structureAreas = placeBuilderStates.preparation.areas.map((a, i) => ({ id: `area-${i}`, label: a.name }))
// khaosd's own blocks and messages (internal/api/casting_voice.go, khaos-manager#1091).
const readinessModel = { id: 'qwen3-tts-1.7b', name: 'Qwen3 TTS 1.7B', repoId: 'Qwen/Qwen3-TTS-1.7B' }
const readinessBlocked = {
  ...readingReadiness,
  voices: readingReadiness.voices.map((v, i) =>
    i === 0 ? { ...v, blocked: { code: 'VOICE_ENGINE_NOT_ENABLED', message: 'kitten is not enabled in Settings › Routing › Speech Generation; cast a voice on the configured engine' } }
    : i === 1 ? { ...v, blocked: { code: 'MODELS_MISSING', message: `not downloaded on this Mac: ${readinessModel.name}; download in Settings › On-device engines`, models: [readinessModel] } }
    : v),
  modelsMissing: [readinessModel],
}
// The Run examples' `maxCalls` are khaosd's preflight (story-overview.json): Engine's capture has
// no preflight, and those examples are illustrative.
const overviewPreflight = storyOverview['story-analysis/preflight']
// The premise, shape and coverage are Khaos Engine's (engine-v0/analysis.json,
// `GET /v0/stories/{id}/analysis`): each entry's `analysis`, and the structure's `madeBy` beside
// it. The journeys and relationships are the same body's lists, as sent (plan revision 5, A4).
const overviewReads = {
  premise: { kind: 'loaded', data: engineAnalysis.premise.analysis },
  structure: { kind: 'loaded', data: engineAnalysis.structure.analysis },
  coverage: { kind: 'loaded', data: engineAnalysis.coverage.analysis },
  journeys: { kind: 'loaded', data: engineAnalysis.journeys },
  relationships: { kind: 'loaded', data: engineAnalysis.relationships },
}
// The same body's `characters`, which names a pair's ends and places the graph's nodes, and its
// `scenes` in story order, which the lanes are drawn on.
const overviewCharacters = engineAnalysis.characters
const overviewLists = { characterList: overviewCharacters, sceneOrder: engineAnalysis.scenes.map((s) => s.sceneId) }
// ILLUSTRATIVE (D74: a layout threshold the capture cannot reach). Every character with a read
// pair has a name of 7 characters or fewer, so in the capture no line ends at a cut name, and a
// focused, hovered or chosen line's names never take their extra room (K: "Focused line only";
// K on Q8: a name too long for its ray stays cut). Here two linked characters carry long captured
// names: MARCOS, on the right half, takes CORRECTION OFFICER's, and RAY, the one linked character
// on the left half, takes PARK BYSTANDER's, so each of those names shows twice on the ring and the
// left half's cut at its outer end can be seen. Everything else is Engine's capture.
const LONG_NAMES = /** @type {Record<string, string>} */ ({ MARCOS: 'CORRECTION OFFICER', RAY: 'PARK BYSTANDER' })
const overviewLongName = overviewCharacters.map((c) => (c.name && LONG_NAMES[c.name] ? { ...c, name: LONG_NAMES[c.name] } : c))
const overviewMadeBy = engineAnalysis.structure.madeBy
const { names: _unnamedTurns, ...overviewUnnamed } = engineAnalysis.structure.analysis
// ILLUSTRATIVE (D62/D74). Everything here is Engine's capture except three values:
// - the structure's acts and coverage's acts, examples of KSPD's optional shapes (KSPD
//   go/kspdprotocol/v0.136.1 analysis/structure.schema.json:432, coverage-report.schema.json:422),
//   not measurements of this story. Engine sends structure acts only for an author-declared or
//   inferred fit, and this capture's fit is undetermined, so Engine would not send these;
// The coverage scene entries are Engine's own. The one relationship is Engine's first captured
// pair, a skipped one, alone: the list is cut to it.
const overviewStage3Reads = {
  ...overviewReads,
  structure: { kind: 'loaded', data: { ...engineAnalysis.structure.analysis, acts: [{ name: 'Act 1', startIndex: 0, endIndex: 3, fraction: 0.25 }, { name: 'Act 2', startIndex: 4, endIndex: 9, fraction: 0.75 }] } },
  coverage: { kind: 'loaded', data: {
    ...engineAnalysis.coverage.analysis,
    structure: { ...engineAnalysis.coverage.analysis.structure, acts: [{ name: 'Act 1', percentage: 0.25, sceneCount: 4, durationMs: 90000 }, { name: 'Act 2' }] },
  } },
  relationships: { kind: 'loaded', data: [engineAnalysis.relationships[0]] },
}

// A wired host: each figure has a handler, so each is a button. A figure without one draws as a
// group (#99); the strip's own examples show that state by name.
const overviewStrip = {
  coverage: { verdict: engineAnalysis.coverage.analysis.rubric.verdict.value },
  budget: { kind: 'loaded', usd: '10.00', spentUsd: '3.20', remainingUsd: '6.80' },
  review: 7,
  next: { label: 'Find relationships', icon: 'sparkle' },
  oncoverage: () => {},
  onbudget: () => {},
  onreview: () => {},
  onnext: () => {},
}

// The focus place is Khaos Engine's location item of the same name (engine-v0/location-items.json,
// `GET /v0/stories/{id}/locations/{id}`), and its analysis is the `/analysis` body's `places[]`
// entry with the item's id (engine-v0/analysis.json): the `analysis` and the `madeBy` beside it.
// Engine's capture holds no standing for a place, so an example labelled as its capture shows
// none.
const enginePlaceItem = engineLocationItems.find((i) => i.name === focusPlace?.name) ?? null
const enginePlace = engineAnalysis.places.find((p) => p.id === enginePlaceItem?.id)
// Every place in Engine's capture carries `facts` (D62): the record without them is its analysis
// with `facts` removed, nothing else changed.
const enginePlaceNoFacts = enginePlace && Object.fromEntries(Object.entries(enginePlace.analysis).filter(([key]) => key !== 'facts'))
// Engine's capture alone: the place is the location item, its cast is the item's
// `graph_context` and its analysis the `/analysis` body's entry for it. No headings or areas read
// is passed, because Engine serves neither (frame §2b), so neither view is offered. No standing is
// passed: Engine's capture holds none.
const focusPlaceDetail = {
  place: enginePlaceItem,
  detail: { kind: 'loaded', analysis: enginePlace?.analysis ?? null, madeBy: enginePlace?.madeBy ?? null, graphContext: enginePlaceItem?.graph_context ?? null },
  placeList: engineAnalysis.places,
  onview: () => {},
}
const groupObject = objectRecords.find((o) => o.identityKind === 'group' && o.members?.length) ?? objectRecords[0] ?? null
// The Objects table and an object's detail are Khaos Engine's capture: engine-v0/objects.json
// (`GET /v0/stories/{id}/objects`) and engine-v0/object-items.json
// (`GET /v0/stories/{id}/objects/{objectId}`). The focus object is the item that lists the most
// scenes.
const engineObjectItem = engineObjectItems.reduce((most, i) => (most && most.scenes.length >= i.scenes.length ? most : i), null)
// ILLUSTRATIVE (D62): every captured Row is `pending`, so the other review states, an unknown
// status and an unsent one are the first captured Rows with only `status` replaced or removed.
// The last of them also lacks its counts, which every captured Row carries.
const objectReviewStates = ['pending', 'bound', 'refused', 'unresolved', 'deferred']
const engineObjectReviews = [
  ...objectReviewStates.map((status, i) => ({ ...engineObjects.objects[i], status })),
  (({ status: _status, scenes: _scenes, mentions: _mentions, ...row }) => row)(engineObjects.objects[objectReviewStates.length]),
]
const placeDirection = { spatialDescription: 'A narrow one-bedroom over a corner store: a galley kitchen, a couch facing the window, a door to the fire escape.', lighting: 'Street light through blinds', fixedFeatures: ['fire escape', 'galley kitchen'] }
const objectDirection = { form: 'A canvas tote holding three paint tins and brushes.', materials: 'canvas, tin', distinguishingDetails: ['paint-spattered handles'] }
const identitySnippet = (kind, item) => ({ identity: [{ component: IdentitySide, props: { kind, item, named: [], deletable: false } }] })
const placePanes = [
  {
    id: 'place-table', name: 'PlaceTable', kind: 'component', section: 'screens', group: 'places', component: PlaceTable,
    examples: [
      // Khaos Engine's location Rows (engine-v0/locations.json). Engine's capture holds no place
      // standing, so no An column is drawn (#139).
      { label: 'Places (Engine capture)', props: { places: engineLocations.locations, selected: enginePlaceItem?.id ?? '', onselect: () => {} } },
      // ILLUSTRATIVE (D62, as D74 widened it): khaosd's captured standings (staleness.json) put on
      // Engine's Rows, each found by the place's name, which both captures share. Engine serves
      // none; a host that reads them from khaosd passes them, and the An column is drawn.
      { label: 'Standings (illustrative: khaosd standing)', props: {
        places: engineLocations.locations, onselect: () => {},
        standings: Object.fromEntries(engineLocations.locations.flatMap((r) => {
          const standing = stalenessData.locations.find((l) => l.name.toUpperCase() === r.name.toUpperCase())
          return standing ? [[r.id, { state: standing.state }]] : []
        })),
      } },
      { label: 'Empty', props: { places: [] } },
      { label: 'Reading', props: { places: [], status: { kind: 'loading' } } },
      // khaos-app: a failed story read (ATLAS_READ_FAILED on Brick & Steel) once read as an empty story. The message is illustrative.
      { label: 'Read failed (illustrative message)', props: { places: [], status: { kind: 'failed', message: 'Khaos couldn’t read this story.' }, onretry: () => {} } },
    ],
  },
  {
    id: 'place-analysis', name: 'PlaceAnalysis', kind: 'component', section: 'screens', group: 'places', component: PlaceAnalysis,
    examples: [
      // The other places a connection or a reading points at are named from the same body's `places`.
      { label: `${enginePlace?.name ?? 'Place'} (Engine capture)`, props: { analysis: enginePlace?.analysis, madeBy: enginePlace?.madeBy, placeList: engineAnalysis.places } },
      // ILLUSTRATIVE (D62): Engine's captured analysis of the place with `facts` removed, so no
      // Scenes row is drawn, never "Scenes 0" (#80). The `madeBy` is Engine's capture.
      { label: 'No facts (illustrative)', props: { analysis: enginePlaceNoFacts, madeBy: enginePlace?.madeBy, placeList: engineAnalysis.places } },
      // ILLUSTRATIVE (D62, as D74 widened it): every place in Engine's capture carries a
      // `madeBy`, so a host that passes none is shown by leaving it out: no Made by section.
      // The analysis is Engine's capture.
      { label: 'No madeBy (illustrative)', props: { analysis: enginePlace?.analysis, placeList: engineAnalysis.places } },
      { label: 'Empty', props: { analysis: { story: {}, setting: {} } } },
    ],
  },
  {
    id: 'location-headings', name: 'LocationHeadings', kind: 'component', section: 'screens', group: 'places', component: LocationHeadings,
    examples: [
      { label: 'Headings (captured)', props: { read: { kind: 'loaded', read: placeHeadings }, locationId: placesDestination.focus.id, onSplit: () => true, onKeepApart: () => true } },
      { label: 'Merged and kept apart (illustrative decisions)', props: { read: { kind: 'loaded', read: decidedHeadings }, locationId: placesDestination.focus.id, onSplit: () => true, onKeepApart: () => true } },
      { label: 'Writing', props: { read: { kind: 'loaded', read: decidedHeadings }, locationId: placesDestination.focus.id, busy: true } },
      { label: 'Read failed', props: { read: { kind: 'failed', message: 'NOT_FOUND: no such package' } } },
      { label: 'Empty', props: { read: { kind: 'loaded', read: { occurrences: [], decisions: [] } }, locationId: placesDestination.focus.id } },
    ],
  },
  {
    id: 'place-detail', name: 'PlaceDetail', kind: 'component', section: 'screens', group: 'places', component: PlaceDetail,
    examples: [
      { label: `${enginePlaceItem?.name ?? 'Place'} (Engine capture)`, props: focusPlaceDetail },
      // ILLUSTRATIVE (D62, as D74 widened it): the place, cast and analysis are Engine's capture,
      // but the standing is NOT Engine's: it is khaosd's captured standing of this place
      // (staleness.json), stale for khaosd's analysis. Engine's capture holds no place standing,
      // so no stale state can be drawn from it.
      { label: 'Stale (illustrative: khaosd standing)', props: { ...focusPlaceDetail, standing: placeStandings[placesDestination.focus.id] } },
      { label: 'Reading the analysis', props: { ...focusPlaceDetail, detail: { kind: 'loading' } } },
      { label: 'Not analysed yet', props: { ...focusPlaceDetail, detail: { kind: 'idle' } } },
      { label: `${placeBuilderStates.name}: areas (captured)`, props: { place: { id: 'location_01M5MJB4BPSTAAFR77ADHVD4SF', name: placeBuilderStates.name }, areas: { kind: 'loaded', areas: placeBuilderStates.preparation.areas } } },
      { label: 'Empty', props: { place: null } },
    ],
  },
  {
    id: 'story-overview', name: 'StoryOverview', kind: 'component', section: 'screens', group: 'drafts', component: StoryOverview,
    examples: [
      { label: 'B4P (captured)', props: { title: 'B4P', ...overviewReads, ...overviewLists, onselect: () => {} } },
      { label: 'Acts, scene entries and skipped pairs (illustrative schema projections)', props: { title: 'B4P', ...overviewStage3Reads, characterList: overviewCharacters, selected: { kind: 'relationship', index: 0 }, onselect: () => {}, showStructureActs: true, showCoverageActs: true, showSceneEntries: true, showSkippedPairs: true } },
      { label: 'B4P, Advanced (captured)', props: { title: 'B4P', ...overviewReads, ...overviewLists, structureMadeBy: overviewMadeBy, advanced: true, onselect: () => {} } },
      { label: 'Long names on lines, for 300px (illustrative D74: two names replaced)', props: { title: 'B4P', ...overviewReads, ...overviewLists, characterList: overviewLongName, onselect: () => {} } },
      { label: 'A turn selected (captured)', props: { title: 'B4P', ...overviewReads, ...overviewLists, selected: { kind: 'turn', index: 0 }, onselect: () => {} } },
      { label: 'Turns not named yet (captured, names removed)', props: { title: 'B4P', ...overviewReads, ...overviewLists, structure: { kind: 'loaded', data: overviewUnnamed } } },
      { label: 'Nothing made yet', props: { title: 'B4P', premise: { kind: 'missing' }, structure: { kind: 'missing' }, coverage: { kind: 'missing' } } },
      { label: 'Reading', props: { title: 'B4P' } },
      { label: 'Coverage not read (illustrative error)', props: { title: 'B4P', ...overviewReads, ...overviewLists, coverage: { kind: 'failed', message: 'COVERAGE_READ_FAILED: the report could not be parsed' } } },
      // Run actions. ILLUSTRATIVE (D62/D74): each `maxCalls` is b4p's captured preflight (3 per pass);
      // the run states themselves are shapes the capture cannot reach.
      { label: 'Run: Measure the shape (free)', props: { title: 'B4P', premise: { kind: 'missing' }, structure: { kind: 'missing' }, coverage: { kind: 'missing' }, runs: { structure: { kind: 'offer', paid: false } }, onrun: () => {} } },
      { label: 'Run: paid offers (illustrative)', props: { title: 'B4P', premise: { kind: 'missing' }, structure: { kind: 'loaded', data: overviewUnnamed }, coverage: { kind: 'missing' }, runs: { structure: { kind: 'offer', paid: true, maxCalls: overviewPreflight.structureNaming.maxCalls }, coverage: { kind: 'offer', paid: true, maxCalls: overviewPreflight.coverage.maxCalls }, premise: { kind: 'offer', paid: true, maxCalls: overviewPreflight.premise.maxCalls } }, onrun: () => {} } },
      { label: 'Run: needs a budget (illustrative)', props: { title: 'B4P', premise: { kind: 'missing' }, structure: { kind: 'missing' }, coverage: { kind: 'missing' }, runs: { structure: { kind: 'offer', paid: false }, coverage: { kind: 'needs-budget' }, premise: { kind: 'needs-budget' } }, onrun: () => {}, onsetbudget: () => {} } },
      { label: 'Run: running and blocked (illustrative)', props: { title: 'B4P', premise: { kind: 'missing' }, structure: { kind: 'missing' }, coverage: { kind: 'missing' }, runs: { coverage: { kind: 'running', paid: true, progress: 'Scene 12 of 57' }, structure: { kind: 'blocked', reason: 'Another analysis is running on this story. This one can start when it finishes.' }, premise: { kind: 'blocked', reason: 'Another analysis is running on this story. This one can start when it finishes.' } } } },
      { label: 'Run: stopped at the budget, with and without the amounts (illustrative)', props: { title: 'B4P', premise: { kind: 'missing' }, structure: { kind: 'missing' }, coverage: { kind: 'missing' }, runs: { coverage: { kind: 'budget-reached', usd: '10.00', spentUsd: '10.00', maxCalls: overviewPreflight.coverage.maxCalls }, premise: { kind: 'budget-reached', maxCalls: overviewPreflight.premise.maxCalls } }, onrun: () => {}, onsetbudget: () => {} } },
      { label: 'Run: failed, offered again (illustrative)', props: { title: 'B4P', premise: { kind: 'missing' }, structure: { kind: 'missing' }, coverage: { kind: 'missing' }, runs: { premise: { kind: 'failed', message: 'PROVIDER_TIMEOUT: the provider did not answer in time', offer: { paid: true, maxCalls: overviewPreflight.premise.maxCalls } } }, onrun: () => {} } },
      { label: 'Run: done, one line per provider (illustrative)', props: { title: 'B4P', ...overviewReads, ...overviewLists, advanced: true, runs: { coverage: { kind: 'done', totals: [{ attempts: 3, provider: 'openrouter', model: 'qwen/qwen3-235b-a22b' }], maxCalls: overviewPreflight.coverage.maxCalls }, structure: { kind: 'offer', paid: true, maxCalls: 0 } } } },
    ],
  },
  {
    id: 'story-overview-outline', name: 'StoryOverviewOutline', kind: 'component', section: 'screens', group: 'drafts', component: StoryOverviewOutline,
    examples: [
      { label: 'B4P (captured)', props: { ...overviewReads, current: 'coverage', onjump: () => {} } },
      { label: 'Coverage running (illustrative)', props: { ...overviewReads, runs: { coverage: { kind: 'running' } }, onjump: () => {}, showRunning: true } },
      { label: 'Mixed states', props: { premise: { kind: 'missing' }, structure: { kind: 'loaded', data: overviewUnnamed }, coverage: { kind: 'failed', message: 'x' }, onjump: () => {} } },
      { label: 'Reading', props: {} },
    ],
  },
  {
    // The Overview as one screen (operator, 2026-11-10: "New kit component"): the strip, the
    // outline, the document and the side pane, as khaos-app draws them. Select in the document and
    // the side pane follows; choose in the outline and the document jumps. The verdict and reads
    // are B4P's capture; the strip's spend, review count and next step are illustrative.
    id: 'story-overview-screen', name: 'StoryOverviewScreen', kind: 'screen', section: 'screens', group: 'drafts', component: StoryOverviewScreen,
    examples: [
      { label: 'B4P (captured), strip spend and next step (illustrative)', props: { title: 'B4P', ...overviewReads, ...overviewLists, structureMadeBy: overviewMadeBy, strip: overviewStrip, onRevealScene: () => {}, onProjectSettings: () => {} } },
      { label: 'B4P, a character selected (captured)', props: { title: 'B4P', ...overviewReads, ...overviewLists, strip: overviewStrip, selected: { kind: 'character', index: engineAnalysis.coverage.analysis.characters.findIndex((c) => c.name === 'DESMOND') } } },
      { label: 'Reading', props: { title: 'B4P', strip: overviewStrip } },
      { label: 'Empty', props: {} },
    ],
  },
  {
    id: 'story-overview-side', name: 'StoryOverviewSide', kind: 'component', section: 'screens', group: 'drafts', component: StoryOverviewSide,
    examples: [
      { label: 'Skipped pair (illustrative)', props: { ...overviewStage3Reads, characterList: overviewCharacters, selected: { kind: 'relationship', index: 0 }, showSkippedPairs: true } },
      { label: 'A turn (captured)', props: { ...overviewReads, characterList: overviewCharacters, selected: { kind: 'turn', index: 0 }, onRevealScene: () => {} } },
      { label: 'A character (captured)', props: { ...overviewReads, characterList: overviewCharacters, selected: { kind: 'character', index: engineAnalysis.coverage.analysis.characters.findIndex((c) => c.strengths.value.length > 0) } } },
      { label: 'Empty', props: { ...overviewReads, characterList: overviewCharacters } },
    ],
  },
  {
    // The Overview's strip (khaos-app#617). The verdict is B4P's captured coverage; the budget,
    // the review count and the next step are illustrative. Each example passes every handler, so its
    // figures are buttons, unless its label says otherwise: a figure with no handler draws as a group
    // (#99).
    id: 'story-overview-strip', name: 'StoryOverviewStrip', kind: 'component', section: 'screens', group: 'drafts', component: StoryOverviewStrip,
    examples: [
      { label: 'B4P verdict (captured), spend and next step (illustrative)', props: overviewStrip },
      { label: 'Nothing to review: no review figure (illustrative)', props: { ...overviewStrip, review: 0 } },
      { label: 'One thing to review (illustrative)', props: { ...overviewStrip, review: 1 } },
      { label: 'Review label from the host: "To review" (illustrative)', props: { ...overviewStrip, reviewLabel: 'To review' } },
      { label: 'No budget set (illustrative)', props: { ...overviewStrip, budget: { kind: 'none' } } },
      { label: 'Budget spent (illustrative)', props: { ...overviewStrip, budget: { kind: 'loaded', usd: '10.00', spentUsd: '10.00', remainingUsd: '0' } } },
      { label: 'Coverage reading', props: { ...overviewStrip, coverage: { kind: 'reading' } } },
      { label: 'Coverage reading, no oncoverage: a group (illustrative)', props: { ...overviewStrip, coverage: { kind: 'reading' }, oncoverage: undefined } },
      { label: "Coverage couldn't read (illustrative)", props: { ...overviewStrip, coverage: { kind: 'failed' } } },
      { label: 'Budget reading', props: { ...overviewStrip, budget: { kind: 'reading' } } },
      { label: "Budget couldn't read (illustrative)", props: { ...overviewStrip, budget: { kind: 'failed', message: 'The budget could not be read.' } } },
      // khaos-alpine#18: while the analysis read is pending, the host has nowhere to open coverage.
      { label: 'Coverage not made, no oncoverage: a group, not a button (illustrative)', props: { ...overviewStrip, coverage: null, oncoverage: undefined } },
      { label: 'Empty: no handlers, so no buttons', props: {} },
    ],
  },
  {
    id: 'reading-readiness', name: 'ReadingReadiness', kind: 'component', section: 'screens', group: 'drafts', component: ReadingReadiness,
    examples: [
      { label: 'B4P, first scene (captured)', props: { readiness: { kind: 'loaded', readiness: readingReadiness }, sceneId: readingReadiness.scenes[0].sceneId, onLockVoice: () => {} } },
      { label: 'B4P, Advanced (captured)', props: { readiness: { kind: 'loaded', readiness: readingReadiness }, sceneId: readingReadiness.scenes[0].sceneId, advanced: true, onLockVoice: () => {} } },
      { label: 'A refused scene (illustrative)', props: { readiness: { kind: 'loaded', readiness: readinessRefused }, sceneId: readingReadiness.scenes[0].sceneId, onLockVoice: () => {} } },
      { label: 'Voices need attention (illustrative)', props: { readiness: { kind: 'loaded', readiness: readinessVoices }, sceneId: readingReadiness.scenes[0].sceneId, onLockVoice: () => {} } },
      { label: 'Voices blocked from rendering (illustrative)', props: { readiness: { kind: 'loaded', readiness: readinessBlocked }, sceneId: readingReadiness.scenes[0].sceneId, onLockVoice: () => {}, onRecast: () => {}, onDownloadModels: () => {} } },
      { label: 'Checking', props: { readiness: { kind: 'loading' } } },
      { label: 'Not checked (illustrative error)', props: { readiness: { kind: 'failed', message: 'READINESS_FAILED' } } },
    ],
  },
  {
    id: 'place-areas', name: 'PlaceAreas', kind: 'component', section: 'screens', group: 'places', component: PlaceAreas,
    examples: [
      { label: `${placeBuilderStates.name}: six areas, collapsed (captured)`, props: { read: { kind: 'loaded', areas: placeBuilderStates.preparation.areas } } },
      { label: 'Three areas, open (captured)', props: { read: { kind: 'loaded', areas: placeBuilderStates.preparation.areas.slice(0, 3) } } },
      { label: 'Reading', props: { read: { kind: 'loading' } } },
      { label: 'Read failed', props: { read: { kind: 'failed', message: 'PLACE_BUILDER_FAILED: no such place' } } },
      { label: 'Empty', props: { read: { kind: 'loaded', areas: [] } } },
    ],
  },
  {
    id: 'subject-design', name: 'SubjectDesign', kind: 'component', section: 'screens', group: 'places', component: SubjectDesign,
    examples: [
      { label: 'Design in use (illustrative)', props: { kind: 'location', name: focusPlace?.name ?? '', design: { kind: 'chosen', image: { url: DEMO_COVER } }, ondesign: () => {} } },
      { label: 'Designing (illustrative)', props: { kind: 'location', name: focusPlace?.name ?? '', design: { kind: 'awaiting' }, activity: 'Drawing 2 of 4…', ondesign: () => {} } },
      { label: 'Reading', props: { kind: 'object', design: { kind: 'reading' } } },
      { label: 'Artwork not read', props: { kind: 'object', design: { kind: 'chosen', image: { url: '', error: 'NOT_FOUND: reference sheet missing' } }, ondesign: () => {} } },
      { label: 'Empty', props: { kind: 'location', design: { kind: 'none' }, ondesign: () => {} } },
    ],
  },
  {
    id: 'place-side', name: 'PlaceSide', kind: 'component', section: 'screens', group: 'places', component: PlaceSide,
    examples: [
      { label: `${focusPlace?.name ?? 'Place'} (captured identity, illustrative design state)`, props: { selected: true, name: focusPlace?.name ?? '', design: { kind: 'none' }, ondesign: () => {} }, snippets: identitySnippet('location', focusPlace) },
      { label: 'Designed (illustrative)', props: { selected: true, name: focusPlace?.name ?? '', design: { kind: 'chosen', image: { url: DEMO_COVER } }, direction: placeDirection, ondesign: () => {} }, snippets: identitySnippet('location', focusPlace) },
      { label: `${placeBuilderStates.name}: four states, Interior · Day shown (captured states, illustrative design)`, props: { selected: true, name: placeBuilderStates.name, design: { kind: 'chosen', image: { url: DEMO_COVER } }, states: placeBuilderStates.states, state: 'INT|DAY|', onstate: () => {}, ondesign: () => {} } },
      { label: 'A state not read (captured states, illustrative error)', props: { selected: true, name: placeBuilderStates.name, design: { kind: 'none' }, states: placeBuilderStates.states, state: 'INT|DAY|', stateError: 'PLACE_BUILDER_FAILED: the place builder could not read this state', onstate: () => {}, ondesign: () => {} } },
      { label: 'One state: nothing to choose (captured)', props: { selected: true, name: placeBuilderStates.name, design: { kind: 'chosen', image: { url: DEMO_COVER } }, states: placeBuilderStates.states.slice(0, 1), state: placeBuilderStates.states[0].key, ondesign: () => {} } },
      { label: 'Empty', props: { selected: false } },
    ],
  },
  {
    // Both fill the panel a host gives them and have no size of their own, so they are shown
    // filling the canvas, as a screen is.
    id: 'place-plan', name: 'PlacePlan', kind: 'screen', section: 'screens', group: 'places', component: PlacePlan,
    examples: [
      { label: 'The conformance place (kit v0.4.0)', props: { definition: placeConformance, onselect: () => {} } },
      { label: 'A fixture selected', props: { definition: placeConformance, selected: 'Desk', onselect: () => {} } },
      { label: 'A camera selected', props: { definition: placeConformance, selected: 'Corner', onselect: () => {} } },
      { label: 'Empty', props: { definition: null } },
    ],
  },
  {
    id: 'place-viewer', name: 'PlaceViewer', kind: 'screen', section: 'screens', group: 'places', component: PlaceViewer,
    examples: [
      { label: 'Through Corner (kit v0.4.0 build)', props: { definition: placeConformance, model: placeConformanceModel, camera: 'Corner', onselect: () => {}, onload: () => {} } },
      { label: 'Through Back (kit v0.4.0 build)', props: { definition: placeConformance, model: placeConformanceModel, camera: 'Back', onselect: () => {}, onload: () => {} } },
      { label: 'Could not load (bytes that are not a .glb)', props: { definition: placeConformance, model: new Uint8Array([0, 1, 2, 3]), camera: 'Corner' } },
      { label: 'Unknown camera', props: { definition: placeConformance, model: placeConformanceModel, camera: 'Nowhere' } },
      { label: 'Empty', props: { definition: null, model: null } },
    ],
  },
  {
    id: 'place-build-rounds', name: 'PlaceBuildRounds', kind: 'component', section: 'screens', group: 'places', component: PlaceBuildRounds,
    emptyNotApplicable: 'A Build shows its pending tile from the moment it is queued; a host with no Build does not draw this.',
    examples: [
      { label: 'Running, 3 rounds (captured line art)', props: { rounds: buildRounds.slice(0, 3), running: true, spend: '$0.02', detail: buildRoundDetail(3) } },
      { label: 'Completed and submitted (captured line art)', props: { rounds: [...buildRounds.slice(0, 3), { ...buildRounds[3], kind: 'submitted' }], spend: '$0.04', outcome: 'Built in 4 rounds', detail: buildRoundDetail(4) } },
      { label: 'Round limit, with problems (illustrative problems)', props: { rounds: buildRoundsWithProblems, outcome: 'Stopped at the round limit', selected: 4, detail: buildRoundDetail(4, true) } },
      { label: '24 rounds (captured line art, repeated)', props: { rounds: buildRounds24, outcome: 'Stopped at the round limit', detail: buildRoundDetail(4) } },
      { label: 'Queued', props: { rounds: [], running: true, spend: '$0.00' } },
    ],
  },
  {
    // Presets, buildings and kinds are khaosd's (internal/placebuild/structure.go, v0.192.0);
    // the size labels are the host's, illustrative here. Areas are B4P's captured analysed
    // areas, with illustrative ids. The problem is khaosd's NotLaidOut sentence, numbers
    // illustrative. The review below is the conformance place, standing in for a laid-out plan.
    id: 'place-structure', name: 'PlaceStructure', kind: 'component', section: 'screens', group: 'places', component: PlaceStructure,
    examples: [
      { label: 'First layout (illustrative labels)', props: { ...structureBase, preset: '1br1ba', place: 'apartment', first: true, canLayOut: true } },
      { label: `Another layout, ${placeBuilderStates.name} areas (captured areas)`, props: { ...structureBase, preset: '1br1ba', place: 'apartment', another: true, areas: structureAreas, areaKinds: { 'area-0': 'kitchen', 'area-1': 'living', 'area-2': 'bedroom' } }, snippets: { children: [{ component: PlaceReview, props: placeReviewReady }] } },
      { label: 'With problems (illustrative numbers)', props: { ...structureBase, preset: 'studio', place: 'apartment', another: true, areas: structureAreas, problems: ['7 rooms do not fit a 600 sqft apartment at their minimum size'] } },
      { label: 'No areas', props: { ...structureBase, preset: '2br1ba', place: 'house', first: true, canLayOut: true } },
      { label: 'Empty', props: { ...structureBase, first: true, canLayOut: false } },
    ],
  },
  {
    id: 'place-review', name: 'PlaceReview', kind: 'screen', section: 'screens', group: 'places', component: PlaceReview,
    examples: [
      { label: 'Ready to review (kit v0.4.0 build)', props: placeReviewReady },
      { label: 'Through camera Back', props: { ...placeReviewReady, selected: 'Back' } },
      { label: 'An opening selected for editing', props: { ...placeReviewReady, selected: 'Doorway' } },
      { label: 'Unsaved edits', props: { ...placeReviewReady, selected: 'Doorway', draft: placeReviewDraft } },
      { label: 'Saving', props: { ...placeReviewReady, selected: 'Doorway', draft: placeReviewDraft, saving: true } },
      { label: 'Changed since opened', props: { ...placeReviewReady, draft: placeReviewDraft, conflict: 'stale' } },
      { label: 'A build is running', props: { ...placeReviewReady, draft: placeReviewDraft, conflict: 'building' } },
      { label: 'Blender available', props: { ...placeReviewReady, blenderAvailable: true } },
      { label: 'Reviewed', props: { ...placeReviewReady, definition: { ...placeReviewDefinition, review: { state: 'reviewed', notes: 'The doorway and desk read well.' } } } },
      { label: 'On Basic', props: { ...placeReviewReady, advanced: false } },
      { label: 'Loading', props: { advanced: true, loading: true } },
      { label: 'Could not read', props: { advanced: true, error: "The place's definition file is missing." } },
      { label: 'Empty', props: { advanced: true, definition: null } },
    ],
  },
  {
    // The models are the scene's, loaded once; each example is a shot under the playhead.
    id: 'shot-previs', name: 'ShotPrevis', kind: 'screen', section: 'screens', group: 'storyPlayer', component: ShotPrevis,
    examples: [
      { label: 'The conformance shot (kit v0.8.0 build)', props: { ...shotPrevisScene, shot: previsShot } },
      { label: 'Two figures of one build key, tinted apart', props: { ...shotPrevisScene, shot: twinShot } },
      { label: 'Another camera on the same scene', props: { ...shotPrevisScene, shot: { ...previsShot, blocking: { ...shotBlocking, id: 'shot_blocking_reverse', camera: { position: [8.5, 3.5, 1.6], target: [4, 1.5, 0.6], lensMm: 24 } } } } },
      { label: 'Waiting for its place', props: { ...shotPrevisScene, shot: { shotId: 'shot_through', state: 'waiting', reasons: [{ kind: 'placeBuilding', message: 'The place is being built.' }], blocking: null, models: null } } },
      { label: 'Refused by its check', props: { ...shotPrevisScene, shot: { ...previsShot, state: 'refused', reasons: [{ kind: 'visibility', message: 'Rover should be in the shot, but the camera sees none of him.' }] } } },
      { label: 'Not blocked yet', props: { ...shotPrevisScene, shot: { shotId: 'shot_through', state: 'none', reasons: [], blocking: null, models: null } } },
      { label: 'Models not loaded', props: { shot: previsShot, definition: shotPlace, place: null } },
      { label: 'Empty', props: { shot: null } },
    ],
  },
  {
    id: 'shot-plan', name: 'ShotPlan', kind: 'screen', section: 'screens', group: 'storyPlayer', component: ShotPlan,
    examples: [
      { label: 'The conformance shot (kit v0.8.0)', props: shotPlanReady },
      { label: 'A figure selected', props: { ...shotPlanReady, selected: 'Rover' } },
      { label: 'Inspector: the selected figure', props: { ...shotPlanReady, part: 'inspector', selected: 'Rover' } },
      { label: 'Inspector: nothing selected', props: { ...shotPlanReady, part: 'inspector' } },
      { label: 'Empty', props: { blocking: null, definition: null } },
    ],
  },
  {
    id: 'object-table', name: 'ObjectTable', kind: 'component', section: 'screens', group: 'objects', component: ObjectTable,
    examples: [
      { label: 'Objects (Engine capture)', props: { objects: engineObjects.objects, selected: engineObjectItem?.id ?? '', onselect: () => {} } },
      { label: 'Each review state, an unsent one and no counts (illustrative)', props: { objects: engineObjectReviews, onselect: () => {} } },
      { label: 'Empty', props: { objects: [] } },
      { label: 'Reading', props: { objects: [], status: { kind: 'loading' } } },
      // khaos-app: a failed story read (ATLAS_READ_FAILED on Brick & Steel) once read as an empty story. The message is illustrative.
      { label: 'Read failed (illustrative message)', props: { objects: [], status: { kind: 'failed', message: 'Khaos couldn’t read this story.' }, onretry: () => {} } },
    ],
  },
  {
    id: 'object-detail', name: 'ObjectDetail', kind: 'component', section: 'screens', group: 'objects', component: ObjectDetail,
    examples: [
      { label: `${engineObjectItem?.name ?? 'Object'} (Engine capture)`, props: { object: engineObjectItem, onRevealScene: () => {}, images: { kind: 'loaded', rows: [] }, onview: () => {} } },
      { label: 'Empty', props: { object: null } },
    ],
  },
  {
    id: 'object-side', name: 'ObjectSide', kind: 'component', section: 'screens', group: 'objects', component: ObjectSide,
    examples: [
      { label: `${groupObject?.name ?? 'Object'} (captured identity, illustrative design state)`, props: { selected: true, name: groupObject?.name ?? '', design: { kind: 'none' }, ondesign: () => {} }, snippets: identitySnippet('object', groupObject) },
      { label: 'Designed (illustrative)', props: { selected: true, name: groupObject?.name ?? '', design: { kind: 'chosen', image: { url: objectFigure } }, direction: objectDirection, ondesign: () => {} }, snippets: identitySnippet('object', groupObject) },
      { label: 'Empty', props: { selected: false } },
    ],
  },
]

// The Images and Audio destinations' panes (catalog app-coverage plan, T5), on Broken in 4
// Places as khaosd serves it (images-audio-destination.json): the images of Madison, Desmond's
// apartment and the largest object group, every recording of the first scene, and one line
// take's waveform. Image bytes and audio have no capture: the illustrative figures stand in
// for the images (D62), and the line take plays no sound. The project refuses no take, so the
// refused examples are built from its captured recordings and say so.
const imageSubjects = imagesAudio.subjects
const firstImageRows = imageRows(imageSubjects)
const generatedRow = firstImageRows.find((r) => r.provenance) ?? firstImageRows[0] ?? null
const uploadedRow = firstImageRows.find((r) => r.origin === 'uploaded') ?? null
const thumbUrls = Object.fromEntries(firstImageRows.map((r) => [r.referenceId, r.subjectKind === 'character' ? madisonFigure : DEMO_COVER]))
const sceneRecordings = imagesAudio.recordings
const lineTake = sceneRecordings.find((r) => r.id === imagesAudio.peaks.recordingId) ?? null
const sceneRead = sceneRecordings.find((r) => r.kind === 'scene') ?? null
// KSPD v0.106.0's assembled shape, which khaosd does not serve yet: the read's own file, made
// from three of the captured line takes rather than by a provider.
const assembledRead = sceneRead && {
  ...sceneRead,
  media: { format: sceneRead.media.format, sizeBytes: sceneRead.media.sizeBytes, assembledFrom: sceneRecordings.filter((r) => r.kind === 'line').slice(0, 3).map((r) => r.id) },
}
const takePeaks = { [imagesAudio.peaks.recordingId]: { kind: 'loaded', peaks: imagesAudio.peaks.value } }
const refusedFrom = (r, code, reason) => ({ kind: r.kind, id: r.id, scene: r.scene, code, reason })
const illustrativeRefused = lineTake ? [
  refusedFrom(lineTake, 'TAKE_NOT_CONFORMANT', 'take document is nonconformant: audio sha256 does not match the file'),
  refusedFrom({ ...lineTake, id: `${lineTake.id}-2`, scene: undefined }, 'TAKE_NOT_CONFORMANT', 'take document names no event'),
] : []
const mediaPanes = [
  {
    id: 'image-table', name: 'ImageTable', kind: 'component', section: 'screens', group: 'images', component: ImageTable,
    examples: [
      { label: 'Images (captured, illustrative thumbnails)', props: { rows: firstImageRows, urls: thumbUrls, selected: generatedRow?.referenceId ?? '', onselect: () => {}, onthumb: () => {} } },
      { label: 'Thumbnails reading', props: { rows: firstImageRows, onthumb: () => {} } },
      { label: 'Empty', props: { rows: [] } },
    ],
  },
  {
    id: 'image-detail', name: 'ImageDetail', kind: 'component', section: 'screens', group: 'images', component: ImageDetail,
    examples: [
      { label: 'A generated image (captured, illustrative image)', props: { row: generatedRow, src: madisonFigure, onRevealSubject: () => {} } },
      { label: 'An uploaded image (captured)', props: { row: uploadedRow, src: '', onRevealSubject: () => {} } },
      { label: 'Empty', props: { row: null } },
    ],
  },
  {
    id: 'image-side', name: 'ImageSide', kind: 'component', section: 'screens', group: 'images', component: ImageSide,
    examples: [
      { label: 'A generated image (captured)', props: { row: generatedRow } },
      { label: 'Empty', props: { row: null } },
    ],
  },
  {
    id: 'audio-table', name: 'AudioTable', kind: 'component', section: 'screens', group: 'audio', component: AudioTable,
    examples: [
      { label: 'The first scene (captured)', props: { rows: sceneRecordings, peaks: takePeaks, selected: lineTake?.id ?? '', onselect: () => {}, onpeaks: () => {} } },
      { label: 'Peaks failed', props: { rows: sceneRecordings.slice(0, 3), peaks: Object.fromEntries(sceneRecordings.slice(0, 3).map((r) => [r.id, { kind: 'failed', message: 'peaks unavailable: the audio file could not be decoded' }])) } },
      { label: 'Empty', props: { rows: [] } },
    ],
  },
  {
    id: 'audio-detail', name: 'AudioDetail', kind: 'component', section: 'screens', group: 'audio', component: AudioDetail,
    examples: [
      { label: 'A line take (captured, silent)', props: { recording: lineTake, playback: { kind: 'ready', url: '' }, peaks: takePeaks[imagesAudio.peaks.recordingId], onRevealScene: () => {}, onRevealCharacter: () => {}, onOpenVoice: () => {} } },
      { label: "A scene read (another scene's captured read)", props: { recording: sceneRead, onRevealScene: () => {}, onOpenVoice: () => {} } },
      { label: 'A scene read assembled from takes (illustrative media)', props: { recording: assembledRead, onRevealScene: () => {}, onOpenVoice: () => {} } },
      { label: 'Reading the recording', props: { recording: lineTake, playback: { kind: 'loading' } } },
      { label: 'Recording not read', props: { recording: lineTake, playback: { kind: 'failed', message: 'NOT_FOUND: take audio missing' } } },
      { label: 'Empty', props: { recording: null } },
    ],
  },
  {
    id: 'audio-side', name: 'AudioSide', kind: 'component', section: 'screens', group: 'audio', component: AudioSide,
    examples: [
      { label: 'A line take (captured)', props: { recording: lineTake } },
      { label: 'A scene read (captured)', props: { recording: sceneRead } },
      { label: 'Following a line', props: { recording: sceneRead },
        snippets: { line: [{ component: LineInspector, props: { event: evictionAction ? { elementType: 'action', text: evictionAction.text } : null, backLabel: 'Back to the recording' } }] } },
      { label: 'Empty', props: { recording: null } },
    ],
  },
  {
    id: 'refused-takes', name: 'RefusedTakes', kind: 'component', section: 'screens', group: 'audio', component: RefusedTakes,
    examples: [
      { label: 'Refused line takes (illustrative refusals)', props: { refused: illustrativeRefused, onRevealScene: () => {} } },
      { label: 'Empty', props: { refused: imagesAudio.refused } },
    ],
  },
]

// The Review destination as khaosd serves it (review-destination.json): per kind the largest group
// of identical mentions, the largest mention of a person, and a relation KSPD offers links for,
// with their scene-analysis suggestions. The groups are the capture's, one per kind. What each
// record offers and what a suggestion stands for are Khaos App's (`decisionsFor`,
// `suggestionOffer`), not the engine's: the examples here use its words, with stand-in decisions
// that only enable the buttons.
const pendingReview = reviewDestination.pending
const reviewItems = {
  entity: pendingReview.entityAppearances.map((record) => ({ kind: 'entityAppearance', record })),
  object: pendingReview.objectAppearances.map((record) => ({ kind: 'objectAppearance', record })),
  location: pendingReview.locationAppearances.map((record) => ({ kind: 'locationAppearance', record })),
  place: pendingReview.references.filter((r) => r.referentKind === 'location').map((record) => ({ kind: 'reference', record })),
  person: pendingReview.references.filter((r) => r.referentKind === 'entity').map((record) => ({ kind: 'reference', record })),
  relation: pendingReview.relations.map((record) => ({ kind: 'relation', record, offers: pendingReview.relationEndpoints.filter((o) => o.candidateId === record.id) })),
}
const mentionGroup = (key, items) => ({ key, kind: items[0].kind, label: reviewTitle(items[0]), items, scenes: new Set(items.map((i) => i.record.sceneId)).size })
const reviewQueue = Object.entries(reviewItems).filter(([, items]) => items.length).map(([key, items]) => mentionGroup(key, items))
const pendingCount = Object.values(reviewItems).flat().length
const doorGroup = reviewQueue.find((g) => g.key === 'object') ?? null
const sceneIndex = new Map(scenesDestination.scenes.map((s) => [s.id, s.index + 1]))
const reviewSceneNumber = (sceneId) => sceneIndex.get(sceneId) ?? null
const reviewStory = {
  characters: charactersDestination.characters.map((c) => ({ id: c.id, name: c.name, aliases: c.aliases })),
  objects: scenesDestination.objects.map((o) => ({ id: o.id, name: o.name })),
  groups: scenesDestination.objects.filter((o) => o.identityKind === 'group').map((o) => ({ id: o.id, name: o.name })),
  locations: scenesDestination.locations.map((l) => ({ id: l.id, name: l.name })),
}
const STAND_IN = {}
const UNRESOLVED = 'Leave unresolved'
const verdicts = (bind, not, bindLabel = 'Bind') => [
  { verdict: 'bound', label: bindLabel, primary: true, decision: bind ? STAND_IN : null },
  { verdict: 'refused', label: not, primary: false, decision: STAND_IN },
  { verdict: 'unresolved', label: UNRESOLVED, primary: false, decision: STAND_IN },
]
/** Khaos App's answers for a record in the action, in its words. */
function illustrativeAnswers(item) {
  if (item.kind === 'entityAppearance') return [{ key: 'new', title: 'A new character', subtitle: `named ${item.record.name}` }, { key: 'existing', title: 'Someone already in the story', subtitle: 'choose who' }]
  if (item.kind === 'objectAppearance') return [
    ...item.record.candidateObjectIds.map((id) => ({ key: `existing:${id}`, title: `Same as ${nameIn(reviewStory.objects, id)}`, subtitle: 'already in the story' })),
    { key: 'existing', title: 'Something already in the story', subtitle: 'choose which' },
    { key: 'new:individual', title: 'A new object', subtitle: 'one thing' },
    { key: 'new:group', title: 'A new group of objects', subtitle: 'several of the same thing' },
  ]
  if (item.kind === 'locationAppearance') return [
    ...item.record.candidateLocationIds.map((id) => ({ key: `existing:${id}`, title: `Same as ${nameIn(reviewStory.locations, id)}`, subtitle: 'already in the story' })),
    { key: 'existing', title: 'Something already in the story', subtitle: 'choose which' },
    { key: 'new', title: 'A new place', subtitle: `named ${item.record.proposedDisplayName ?? item.record.sourcePhrase}` },
  ]
  return []
}
/** Khaos App's offers for the choice so far, in its words. */
const illustrativeDecisions = (item) => ({ answer, pick }) => {
  if (item.kind === 'entityAppearance') {
    const chosen = answer === 'new' || (answer === 'existing' && !!pick)
    return {
      kind: 'decidable', create: null, buttons: verdicts(chosen, 'Not a character'),
      hint: !chosen ? 'Choose who it is to bind it. “Not a character” and “Leave unresolved” need no choice.'
        : answer === 'new' ? `Bind adds ${item.record.name} to the story as a new character.` : `Bind adds this appearance to ${nameIn(reviewStory.characters, pick)}.`,
    }
  }
  if (item.kind === 'objectAppearance' || item.kind === 'locationAppearance') {
    const noun = item.kind === 'objectAppearance' ? 'object' : 'place'
    const not = item.kind === 'objectAppearance' ? 'Not an object' : 'Not a place'
    const waiting = answer === null ? 'Choose an answer to bind it.' : answer === 'existing' && !pick ? `Choose which ${noun} to bind it.` : ''
    return {
      kind: 'decidable', create: null, buttons: verdicts(!waiting, not),
      hint: waiting ? `${waiting} “${not}” and “${UNRESOLVED}” need no choice.` : `Bind accepts this answer. “${not}” says the phrase names no ${noun}. ${UNRESOLVED} records that you can't tell yet.`,
    }
  }
  if (item.kind === 'reference') {
    const person = item.record.referentKind === 'entity'
    const pool = person ? reviewStory.characters : reviewStory.locations
    const create = characterNamed(item.record.name, pool) ? null : { kind: person ? 'character' : 'location', name: item.record.name, identityKind: null, sameName: null }
    return {
      kind: 'decidable', create, buttons: verdicts(!!pick, 'Refuse'),
      hint: pick ? `Bind records that “${item.record.sourcePhrase}” names ${nameIn(pool, pick)}. Refuse and Leave unresolved need no choice.` : 'Pick who or what is named to bind it. Refuse and Leave unresolved need no choice.',
    }
  }
  const sides = [['from', item.record.fromPhrase, item.record.fromId], ['to', item.record.toPhrase, item.record.toId]].filter(([, , id]) => !id)
  return {
    kind: 'decidable', create: null,
    buttons: [
      { verdict: 'bound', label: 'Accept', primary: true, decision: null },
      ...item.offers.map((o) => ({ verdict: 'link', label: `Link “${o.side === 'from' ? item.record.fromPhrase : item.record.toPhrase}” to ${nameIn([...reviewStory.characters, ...reviewStory.objects, ...reviewStory.locations], o.link.id)}`, primary: false, decision: STAND_IN })),
      ...verdicts(false, 'Refuse').slice(1),
    ],
    hint: `${sides.map(([, phrase]) => `“${phrase}”`).join(' and ')} ${sides.length > 1 ? 'are' : 'is'} not linked yet. Link it, then accept. Refuse and Leave unresolved need no choice.`,
  }
}
const reviewExample = (label, item) => ({
  label,
  props: { item, story: reviewStory, sceneNumber: reviewSceneNumber, answers: illustrativeAnswers(item), decisionsFor: illustrativeDecisions(item), ondecide: async () => false, oncreate: async () => false },
})
// The suggestions on the door with the most, and Khaos App's words for them.
const SUGGESTION_SAYS = { bind: 'This is someone or something already in the story.', new: 'This is new to the story.', cannot_tell: 'The scene does not settle this.', supported: 'The scene supports this relation.' }
const suggestionRows = (recordId) => reviewDestination.suggestions.filter((s) => s.recordId === recordId).map((suggestion) => ({
  suggestion,
  offer: suggestion.outcome !== 'accepted'
    ? { says: SUGGESTION_SAYS[suggestion.suggestion] ?? suggestion.suggestion, accepts: [], needs: `The engine did not accept this suggestion. ${suggestion.reason ?? ''}`.trim() }
    : suggestion.suggestion === 'new'
      ? { says: SUGGESTION_SAYS.new, accepts: [{ label: 'Accept as one thing', decision: STAND_IN }, { label: 'Accept as a group', decision: STAND_IN }], needs: '' }
      : { says: SUGGESTION_SAYS[suggestion.suggestion] ?? suggestion.suggestion, accepts: [], needs: '' },
}))
const doorSuggested = [...(doorGroup?.items ?? [])].sort((a, b) => suggestionRows(b.record.id).length - suggestionRows(a.record.id).length)[0] ?? null
const doorSuggestions = doorSuggested ? suggestionRows(doorSuggested.record.id) : []
const rejectedSuggestion = reviewDestination.suggestions.find((s) => s.outcome === 'rejected')
const rejectedRows = rejectedSuggestion ? suggestionRows(rejectedSuggestion.recordId) : []
const partOfDoors = doorGroup && { ...doorGroup, included: doorGroup.items.slice(2) }

// Khaos App's windows (catalog app-coverage plan, T9), from app-windows.json and the captures the
// kit's own fixtures already use. The startup checks are the app's own names and khaosd's
// version; their states are illustrative. On this install history is off (khaosd answers
// FEATURE_OFF) and this project has no committed v3 story (ACTIVITY_SOURCE_MISSING), so the
// populated history and activity examples are illustrative, and labelled so.
// LauncherWindow's welcome window: WelcomeWindow's Basic example, drawn by the host.
const launcherWelcome = [{ component: WelcomeWindow, props: { ...welcomeReady, ...welcomeFor('basic'), projects: welcomeProjects, ...welcomeHandlers } }]

const startupChecks = (state) => [
  { name: 'khaosd runtime', state, detail: state === 'ok' ? 'running' : '' },
  { name: 'khaosd handshake', state, detail: state === 'ok' ? `khaosd ${engineData.daemonVersion}` : '' },
  { name: 'On-device engines', state, detail: state === 'ok' ? `${servicesData.length} reported` : '' },
  { name: 'Routing', state, detail: state === 'ok' ? 'settings read' : '' },
]
const illustrativeCheckpoints = [
  { commit: 'c3', message: 'Tighten the eviction scene', at: '2026-10-21T18:40:00Z', restorable: true },
  { commit: 'c2', message: 'After the first analysis', at: '2026-10-20T09:12:00Z', restorable: true },
  { commit: 'c1', message: 'Imported', at: null, restorable: false },
]
const illustrativeActivity = [
  { key: '2026-10-21', title: 'Today', rows: [
    { seq: 3, at: '2026-10-21T18:40:00Z', kind: 'adjudication', actor: 'k', decision: { kind: 'bind', targetKind: 'reference', targetId: 'ref_home' }, changed: ['reference'] },
    { seq: 2, at: '2026-10-21T18:31:00Z', kind: 'analysis', actor: 'khaos-tools', changed: ['scene-analysis', 'character-analysis'] },
  ] },
  { key: '2026-10-20', title: 'Yesterday', rows: [{ seq: 1, at: '2026-10-20T09:12:00Z', kind: 'import', actor: 'k', changed: ['scene', 'character', 'location'] }] },
]
// The data-layer window holds one destination's three panes. Each is that pane's own first
// fixture example, so the window shows what the panes show and restates none of it.
const paneFixtures = [...characterPanes, ...scenePanes, ...placePanes, ...mediaPanes]
const paneOf = (id) => {
  const fixture = paneFixtures.find((f) => f.id === id)
  return [{ component: fixture?.component, props: fixture?.examples[0]?.props }]
}
const shellWindow = (destination, label) => ({
  title: 'BROKEN IN 4 PLACES',
  modes: [{ value: 'data', label: 'Data' }, { value: 'atlas', label: 'Atlas' }, { value: 'player', label: 'Player' }],
  presentation: 'data',
  panes: toolbarPanes,
  commands: toolbarCommands,
  filter: '',
  filterLabel: `Filter ${label.toLowerCase()}`,
  workspace: 'story',
  workspaces: workspaceModes.slice(0, 2),
  layout: dockStory,
  panels: { ...dockPanels, table: { ...dockPanels.table, label } },
  sections: sourceSections,
  destination,
  onPresentation: () => {}, onTogglePane: () => {}, onRun: () => {}, onFilter: () => {}, onWorkspace: () => {}, onLayoutChange: () => {}, onDestination: () => {}, onProjectSettings: () => {},
})
const shellDestination = (destination, label) => {
  const pane = destination.replace(/s$/, '')
  return {
    label: `${label} (captured panes)`,
    props: shellWindow(destination, label),
    snippets: { table: paneOf(`${pane}-table`), detail: paneOf(`${pane}-detail`), side: paneOf(`${pane}-side`) },
  }
}
const capturedModels = appWindowsData.models
// As Khaos App names an engine: the captured services list's name for that id, else nothing.
const serviceName = (id) => servicesData.find((s) => s.id === id)?.name ?? ''
const windowPanes = [
  {
    id: 'splash', name: 'Splash', kind: 'screen', section: 'screens', group: 'splashWindow', component: Splash,
    emptyNotApplicable: 'The splash always shows its mark and the checks it runs.',
    examples: [
      { label: 'Checks running (illustrative states)', props: { appVersion: '0.86.0', checks: startupChecks('pending') } },
      { label: 'All checks passed (illustrative states)', props: { appVersion: '0.86.0', checks: startupChecks('ok') } },
      { label: 'The engine did not start (illustrative)', props: { appVersion: '0.86.0', checks: [{ name: 'khaosd runtime', state: 'failed', detail: 'khaosd is not running' }, ...startupChecks('skipped').slice(1)] } },
    ],
  },
  {
    // Voice names, languages and providers are captured (voices.json); the panes' states and the
    // studio's takes are illustrative.
    id: 'voices', name: 'Voices', kind: 'screen', section: 'screens', group: 'voicesWindow', component: Voices,
    examples: [
      { label: 'Speak a line (captured voices)', props: { view: 'speak', voices: voicesWindowVoices, profileId: voicesWindowVoices[0]?.id ?? '', picked: { name: voicesWindowVoices[0]?.name ?? '', directionReason: '', hosted: null }, line: 'We were never meant to find this place.', canSpeak: true, onProfile: () => {}, onSpeak: () => {} } },
      { label: 'Your voices (captured voices)', props: { view: 'profiles', voices: voicesWindowVoices, ownId: voicesWindowVoices[1]?.id ?? '', ownVoice: { id: voicesWindowVoices[1]?.id ?? '', name: voicesWindowVoices[1]?.name ?? '', kind: 'A preset speaker', language: voicesWindowVoices[1]?.language ?? '', notLocked: false, removal: '', remove: null, lock: null }, onOwn: () => {} } },
      { label: 'Voice studio', props: { view: 'studio', voices: voicesWindowVoices, studio: { kind: 'local' } }, snippets: { voiceStudio: [{ component: VoiceStudio, props: { modes: ['Design', 'Clone', 'Preset'] } }] } },
      { label: 'A refusal (illustrative message)', props: { view: 'speak', voices: voicesWindowVoices, outcomes: [{ key: 'speech', tone: 'error', title: 'khaosd did not speak that', detail: 'No provider is connected for Speech Generation.' }] } },
      { label: 'Paid from an open story (illustrative stories)', props: { view: 'speak', voices: voicesWindowVoices, story: { choices: voicesStories, chosen: voicesStories[0].id, reason: '', fixed: false }, onStory: () => {} } },
      { label: 'Paid from the character’s story (illustrative)', props: { view: 'studio', voices: voicesWindowVoices, studio: { kind: 'local' }, story: { choices: [voicesStories[2]], chosen: voicesStories[2].id, reason: '', fixed: true } }, snippets: { voiceStudio: [{ component: VoiceStudio, props: { modes: ['Design', 'Clone', 'Preset'] } }] } },
      { label: 'No story open (illustrative wording)', props: { view: 'speak', voices: voicesWindowVoices, story: { choices: [], chosen: '', reason: 'Open a story first. Hosted voices are paid from its budget.', fixed: false } } },
      { label: 'Your voices undeclared (illustrative version)', props: { view: 'profiles', own: { kind: 'undeclared', description: 'It does not declare the voice-profile protocol, so your voices are not read from it here. Reported version: khaosd 0.169.0' } } },
      { label: 'Reading', props: { view: 'speak', speak: { kind: 'loading' } } },
      { label: 'Empty', props: { view: 'speak', voices: [] } },
    ],
  },
  {
    id: 'voice-row', name: 'VoiceRow', kind: 'component', section: 'screens', group: 'voicesWindow', component: VoiceRow,
    emptyNotApplicable: 'A row is one voice; the Voices window lists none when the library is empty.',
    examples: [
      { label: 'A voice (captured)', props: { name: voicesData[0]?.name ?? '', language: voicesData[0]?.language ?? '', source: voicesData[0]?.provider ?? '', onclick: () => {} } },
      { label: 'Selected', props: { name: voicesData[1]?.name ?? '', language: voicesData[1]?.language ?? '', source: voicesData[1]?.provider ?? '', selected: true } },
      { label: 'With a status (illustrative)', props: { name: voicesData[2]?.name ?? '', language: voicesData[2]?.language ?? '', source: voicesData[2]?.provider ?? '', status: 'not locked' } },
    ],
  },
  {
    // Project Settings › Budget: one dollar limit (K, 2026-10-24: "one fucking number ($USD) as MAX
    // spend"). ILLUSTRATIVE (D62/D74): khaosd serves this shape from khaos-manager #1032 on.
    id: 'budget-pane', name: 'BudgetPane', kind: 'component', section: 'screens', group: 'projectSettingsWindow', component: BudgetPane,
    examples: [
      { label: 'Limit and spend (illustrative)', props: { budget: { kind: 'loaded', usd: '10.00', spentUsd: '1.23', remainingUsd: '8.77' }, onsave: () => {}, onreset: () => {} } },
      { label: 'Nothing left (illustrative)', props: { budget: { kind: 'loaded', usd: '10.00', spentUsd: '10.00', remainingUsd: '0' }, onsave: () => {}, onreset: () => {} } },
      { label: "No budget yet, the engine's suggestions (illustrative)", props: { budget: { kind: 'none', suggested: { usd: ['10', '25', '100'] } }, onsave: () => {} } },
      { label: 'Saving', props: { budget: { kind: 'loaded', usd: '10.00', spentUsd: '1.23', remainingUsd: '8.77' }, save: { kind: 'saving' } } },
      { label: 'Refused (illustrative error)', props: { budget: { kind: 'loaded', usd: '10.00', spentUsd: '1.23', remainingUsd: '8.77' }, save: { kind: 'invalid', message: 'INVALID_BUDGET: usd must be a decimal' }, onsave: () => {} } },
      { label: 'Not read (illustrative error)', props: { budget: { kind: 'failed', message: 'BUDGET_UNREADABLE: the budget file could not be parsed' } } },
      { label: 'Empty', props: { budget: { kind: 'none' }, onsave: () => {} } },
    ],
  },
  {
    // A story's own settings window (khaos.machine stage 3 display plan A6). ILLUSTRATIVE amounts in
    // khaosd's dollars-only shape (khaos-manager #1032).
    id: 'project-settings', name: 'ProjectSettings', kind: 'screen', section: 'screens', group: 'projectSettingsWindow', component: ProjectSettings,
    examples: [
      { label: 'Limit and spend (illustrative)', props: { budget: { kind: 'loaded', usd: '10.00', spentUsd: '1.23', remainingUsd: '8.77' }, onsave: () => {}, onreset: () => {} } },
      { label: "No budget yet, the engine's suggestions (illustrative)", props: { budget: { kind: 'none', suggested: { usd: ['10', '25', '100'] } }, onsave: () => {} } },
      { label: 'Empty', props: { budget: { kind: 'none' }, onsave: () => {} } },
    ],
  },
  {
    id: 'models-pane', name: 'ModelsPane', kind: 'component', section: 'screens', group: 'settingsWindow', component: ModelsPane,
    examples: [
      { label: "This Mac's models (captured)", props: { inventory: { kind: 'served', models: capturedModels }, engineName: serviceName, token: { text: 'Connected', tone: 'success' }, onDownload: () => {}, onProviders: () => {} } },
      { label: 'A download failed (illustrative)', props: { inventory: { kind: 'served', models: capturedModels.map((m, i) => (i === 0 ? { ...m, installed: false, sizeBytes: 0, download: 'failed', downloadError: 'huggingface-cli: 401 Unauthorized' } : m)) }, engineName: serviceName } },
      { label: 'Confirming a download', props: { inventory: { kind: 'served', models: capturedModels }, engineName: serviceName, confirming: { name: capturedModels[0]?.name ?? '', blurb: 'About 3 GB, from Hugging Face.' } } },
      { label: 'Reading', props: { inventory: { kind: 'unread' } } },
      { label: 'Empty', props: { inventory: { kind: 'served', models: [] } } },
    ],
  },
  {
    // Providers as khaosd lists them: ids and readiness captured in provider-status.json; the
    // titles are the ids, because the capture holds no display names.
    id: 'provider-setup', name: 'ProviderSetup', kind: 'screen', section: 'screens', group: 'settingsWindow', component: ProviderSetup,
    examples: [
      { label: 'Added providers (captured readiness)', props: { embedded: true, configuredProviders: setupProviders, configuredProviderGroups: [{ id: 'all', label: '', providers: setupProviders }], onChoose: () => {}, onShowEngines: () => {} } },
      { label: 'Getting started (illustrative)', props: { onboarding: { kind: 'served', preference: 'cloud' }, pathSetup: { kind: 'served', path: 'basic' }, configuredProviders: setupProviders.slice(0, 2), configuredProviderGroups: [{ id: 'all', label: '', providers: setupProviders.slice(0, 2) }], onOpenSetup: () => {} } },
      { label: 'Adding a key (illustrative plan)', props: { providers: setupProviders, selectedProviderId: setupProviders.find((p) => p.id === 'groq')?.id ?? null, plan: { steps: [{ kind: 'authenticate.apiKey', state: 'available', title: 'Add your API key', inputs: [{ id: 'api_key', label: 'API Key', sensitive: true, required: true }] }] }, isActionable: () => true } },
      { label: 'Before signing in (captured disclosure)', props: { providers: disclosureProvider, selectedProviderId: setupData.disclosures[0]?.providerId ?? null, pendingDisclosure: setupData.disclosures[0] ?? null } },
      { label: 'Reading', props: { loadingProviders: true } },
      { label: 'Empty', props: { configuredProviders: [], configuredProviderGroups: [] } },
    ],
  },
  {
    // The path block is captured (setup.json); the feature rows and connections are illustrative.
    id: 'setup', name: 'Setup', kind: 'screen', section: 'screens', group: 'setupWindow', component: Setup,
    examples: [
      { label: 'Your setup (captured path)', props: { sections: setupSections, digest: setupDigest, onboarding: setupOnboarding('summary') } },
      { label: 'Choosing the path (captured)', props: { onboarding: setupOnboarding('path') } },
      { label: 'Turning features on (illustrative)', props: { onboarding: setupOnboarding('features') } },
      { label: 'The checklist (captured tools)', props: { sections: setupSections, digest: setupDigest, ready: setupSections[0]?.items.length ?? 0, total: setupSections[0]?.items.length ?? 0, canProbe: true, probedLabel: 'Checked 9:41 AM', onProbe: () => {}, onInstall: () => {} } },
      { label: 'Confirming an install (illustrative)', props: { digest: setupDigest, confirm: { target: 'Hugging Face CLI', description: 'Downloads AI models for the speech engines. khaosd will run: brew install huggingface-cli', bulk: false, methods: [{ id: 'brew', label: 'Homebrew' }, { id: 'curl', label: 'curl' }], method: 'brew' } } },
      { label: 'Not checked (illustrative message)', props: { standing: 'khaosd is not reachable, so nothing could be checked.' } },
      { label: 'Empty', props: { digest: [], sections: [] } },
    ],
  },
  {
    // Rows are illustrative: the capture holds no per-kind connect rows.
    id: 'setup-connect', name: 'SetupConnect', kind: 'component', section: 'screens', group: 'setupWindow', component: SetupConnect,
    examples: [
      { label: 'Connect what you need (illustrative)', props: { rows: connectRows, preference: 'cloud', signedInKinds: ['analysis'], onAct: () => {}, onOpenSettings: () => {} } },
      { label: 'Basic path', props: { rows: connectRows, preference: 'cloud', basic: true } },
      { label: 'Finish setup first', props: { rows: [{ ...connectRows[1], state: 'finish-setup' }], finishSetup: { settling: false } } },
      { label: 'Empty', props: { rows: [] } },
    ],
  },
  {
    id: 'resources', name: 'Resources', kind: 'screen', section: 'screens', group: 'resourcesWindow', component: Resources,
    examples: [
      { label: 'The registry (captured)', props: { state: { kind: 'loaded' }, artifacts: catalogData.artifacts, onSelect: () => {} } },
      { label: 'Reading', props: { state: { kind: 'loading' } } },
      { label: 'Could not read (illustrative message)', props: { state: { kind: 'failed', message: 'khaosd is not running.' } } },
      { label: 'Empty', props: { state: { kind: 'loaded' }, artifacts: [] } },
    ],
  },
  {
    id: 'activity', name: 'Activity', kind: 'screen', section: 'screens', group: 'activityWindow', component: Activity,
    examples: [
      { label: 'No committed story (captured)', props: { state: appWindowsData.activity?.error?.code === 'ACTIVITY_SOURCE_MISSING' ? { kind: 'missing' } : { kind: 'loading' }, projectTitle: 'BROKEN IN 4 PLACES' } },
      { label: 'Changes by day (illustrative)', props: { state: { kind: 'loaded' }, projectTitle: 'BROKEN IN 4 PLACES', total: 3, rowCount: 3, days: illustrativeActivity, onQuery: () => {} } },
      { label: 'Filtered to nothing (illustrative)', props: { state: { kind: 'loaded' }, projectTitle: 'BROKEN IN 4 PLACES', total: 3, rowCount: 3, days: [], query: 'merge' } },
      { label: 'Could not read (illustrative message)', props: { state: { kind: 'failed', message: 'khaosd is not running.' }, projectTitle: 'BROKEN IN 4 PLACES' } },
      { label: 'Empty', props: { state: { kind: 'loaded' }, projectTitle: 'BROKEN IN 4 PLACES', total: 0, rowCount: 0 } },
      // Paged (#40): the newest page is Today's two rows of the three; the totals are what
      // kspd-events would report for these rows.
      { label: 'Paged, older to load (illustrative)', props: { state: { kind: 'loaded' }, projectTitle: 'BROKEN IN 4 PLACES', days: illustrativeActivity.slice(0, 1), feed: { hasMore: true, storyTotal: 3 }, onQuery: () => {}, onLoadOlder: () => {} } },
      { label: 'Paged, older page failed (illustrative message)', props: { state: { kind: 'loaded' }, projectTitle: 'BROKEN IN 4 PLACES', days: illustrativeActivity.slice(0, 1), feed: { hasMore: true, storyTotal: 3, older: { kind: 'failed', message: 'khaosd is not running.' } }, onLoadOlder: () => {} } },
      { label: 'Search matched nothing (illustrative)', props: { state: { kind: 'loaded' }, projectTitle: 'BROKEN IN 4 PLACES', days: [], query: 'merge', feed: { hasMore: false, storyTotal: 3, matchedTotal: 0 }, onQuery: () => {} } },
      { label: 'Search unsupported by khaosd (illustrative)', props: { state: { kind: 'loaded' }, projectTitle: 'BROKEN IN 4 PLACES', days: [], query: 'merge', feed: { storyTotal: 3, search: { kind: 'unsupported' } }, onQuery: () => {} } },
      { label: 'History unreadable by this khaosd', props: { state: { kind: 'unsupported' }, projectTitle: 'BROKEN IN 4 PLACES' } },
    ],
  },
  {
    // The paged feed's foot (#40), alone. Counts are the illustrative three-change story above.
    id: 'activity-feed-status', name: 'ActivityFeedStatus', kind: 'component', section: 'screens', group: 'activityWindow', component: ActivityFeedStatus,
    examples: [
      { label: 'Older to load (illustrative)', props: { feed: { hasMore: true, storyTotal: 3 }, loaded: 2, onLoadOlder: () => {} } },
      { label: 'Loading older (illustrative)', props: { feed: { hasMore: true, storyTotal: 3, older: { kind: 'loading' } }, loaded: 2 } },
      { label: 'Older page failed (illustrative message)', props: { feed: { hasMore: true, storyTotal: 3, older: { kind: 'failed', message: 'khaosd is not running.' } }, loaded: 2, onLoadOlder: () => {} } },
      { label: 'Refresh failed (illustrative message)', props: { feed: { storyTotal: 3, refresh: { kind: 'failed', message: 'khaosd is not running.' } }, loaded: 3, onRefresh: () => {} } },
      { label: 'Searching (illustrative)', props: { feed: { search: { kind: 'searching' } }, query: 'merge' } },
      { label: 'Search matched nothing (illustrative)', props: { feed: { matchedTotal: 0, storyTotal: 3 }, query: 'merge' } },
      { label: 'Empty', props: {} },
    ],
  },
  {
    id: 'problem-report', name: 'ProblemReport', kind: 'screen', section: 'screens', group: 'problemReportWindow', component: ProblemReport,
    emptyNotApplicable: 'A report always has something to say, even with the engine down; Gathering shows it before it is ready.',
    examples: [
      { label: 'Ready (illustrative report)', props: { state: { kind: 'ready', text: `Khaos App 0.86.0\nkhaosd ${engineData.daemonVersion} · running\nmacOS 27.0 (arm64)\n\n--- khaosd log (last 3 lines) ---\n…` }, onEmail: () => {}, onSave: () => {} } },
      { label: 'Shared (illustrative note)', props: { state: { kind: 'ready', text: 'Khaos App 0.86.0' }, note: 'The report was saved.' } },
      { label: 'Gathering', props: { state: { kind: 'gathering' } } },
      { label: 'Could not gather (illustrative message)', props: { state: { kind: 'failed', message: 'The logs folder could not be read.' }, onGather: () => {} } },
    ],
  },
  {
    // Totals and analysis counts are captured (characters, scenes, locations and their
    // analyses); no objects are captured, so none are shown.
    id: 'project-window', name: 'ProjectWindow', kind: 'screen', section: 'screens', group: 'projectWindow', component: ProjectWindow,
    examples: [
      { label: 'The project (captured totals)', props: { projectTitle: 'BROKEN IN 4 PLACES', overview: projectWindowOverview, categories: projectWindowCategories, onCategory: () => {}, onOpenPlayer: () => {}, onOpenActivity: () => {} } },
      { label: 'With project history (illustrative)', props: { projectTitle: 'BROKEN IN 4 PLACES', overview: projectWindowOverview, categories: projectWindowCategories }, snippets: { history: [{ component: ProjectHistory, props: { view: { kind: 'tracked', repository: { changedFiles: 4 }, checkpoints: illustrativeCheckpoints }, projectTitle: 'BROKEN IN 4 PLACES' } }] } },
      { label: 'Loading', props: { projectTitle: 'BROKEN IN 4 PLACES', status: { kind: 'loading' } } },
      { label: 'Could not read (illustrative message)', props: { projectTitle: 'BROKEN IN 4 PLACES', status: { kind: 'failed', message: 'khaosd is not running.' } } },
      { label: 'Empty', props: { projectTitle: 'Untitled', overview: [], categories: projectWindowCategories } },
    ],
  },
  {
    id: 'project-history', name: 'ProjectHistory', kind: 'component', section: 'screens', group: 'projectWindow', component: ProjectHistory,
    examples: [
      { label: 'Checkpoints (illustrative)', props: { view: { kind: 'tracked', repository: { changedFiles: 4 }, checkpoints: illustrativeCheckpoints }, projectTitle: 'BROKEN IN 4 PLACES', onDiscard: () => {}, onCheckpoint: () => {}, onRestore: () => {}, onRestoreFiles: () => {} } },
      { label: 'Confirming a restore', props: { view: { kind: 'tracked', repository: { changedFiles: 0 }, checkpoints: illustrativeCheckpoints }, projectTitle: 'BROKEN IN 4 PLACES', pending: { kind: 'restore', checkpoint: illustrativeCheckpoints[1], preview: { token: 't', files: ['scene_01.json', 'scene_02.json'] } } } },
      { label: 'After a checkpoint', props: { view: { kind: 'tracked', repository: { changedFiles: 0 }, checkpoints: illustrativeCheckpoints }, projectTitle: 'BROKEN IN 4 PLACES', outcome: { tone: 'success', title: 'Checkpoint made' } } },
      { label: 'Could not read (illustrative message)', props: { view: { kind: 'failed', message: 'khaosd is not running.' } } },
      { label: 'Empty', props: { view: { kind: 'untracked' }, projectTitle: 'BROKEN IN 4 PLACES', onStart: () => {} } },
    ],
  },
]

const reviewPanes = [
  {
    id: 'review-queue', name: 'ReviewQueue', kind: 'component', section: 'screens', group: 'review', component: ReviewQueue,
    examples: [
      { label: 'The queue (captured)', props: { groups: reviewQueue, selected: 'object', onselect: () => {} } },
      { label: 'Empty', props: { groups: [] } },
    ],
  },
  {
    id: 'review-occurrences', name: 'ReviewOccurrences', kind: 'component', section: 'screens', group: 'review', component: ReviewOccurrences,
    examples: [
      { label: 'Every “door” (captured)', props: { group: doorGroup && { ...doorGroup, included: doorGroup.items }, chosen: doorGroup?.items[0]?.record.id ?? '', sceneNumber: reviewSceneNumber, onchoose: () => {}, onexclude: () => {} } },
      { label: 'Two left for later (illustrative marks)', props: { group: partOfDoors, chosen: doorGroup?.items[2]?.record.id ?? '', sceneNumber: reviewSceneNumber, onchoose: () => {}, onexclude: () => {} } },
      { label: 'Sending', props: { group: doorGroup, busy: true, sceneNumber: reviewSceneNumber } },
      { label: 'Empty', props: { group: null } },
    ],
  },
  {
    id: 'review-suggestions', name: 'ReviewSuggestions', kind: 'component', section: 'screens', group: 'review', component: ReviewSuggestions,
    examples: [
      { label: 'Suggestions on a door (captured, illustrative offers)', props: { rows: doorSuggestions, sceneNumber: reviewSceneNumber, onaccept: () => {}, ondismiss: () => {} } },
      { label: 'One the engine refused (captured)', props: { rows: rejectedRows, sceneNumber: reviewSceneNumber } },
      { label: 'Dismissed (illustrative)', props: { rows: doorSuggestions.slice(0, 1).map((r) => ({ ...r, suggestion: { ...r.suggestion, dismissed: true } })), sceneNumber: reviewSceneNumber } },
      { label: 'Empty', props: { rows: [] } },
    ],
  },
  {
    id: 'extraction-review', name: 'ExtractionReview', kind: 'component', section: 'screens', group: 'review', component: ExtractionReview,
    examples: [
      reviewExample('A character in the action (captured)', reviewItems.entity[0]),
      reviewExample('An object in the action (captured)', reviewItems.object[0]),
      reviewExample('A place in the action (captured)', reviewItems.location[0]),
      reviewExample('A person mentioned (captured, Create and bind)', reviewItems.person[0]),
      reviewExample('A place mentioned (captured)', reviewItems.place[0]),
      reviewExample('A relationship (captured)', reviewItems.relation[0]),
      { label: 'Sending', props: { ...reviewExample('', reviewItems.object[0]).props, busy: true } },
      { label: 'Empty', props: { item: null } },
    ],
  },
  {
    id: 'review-side', name: 'ReviewSide', kind: 'component', section: 'screens', group: 'review', component: ReviewSide,
    examples: [
      { label: 'A door, its group of all (captured)', props: { item: doorSuggested, group: doorGroup && { ...doorGroup, included: doorGroup.items }, count: pendingCount },
        snippets: { answer: [{ component: ReviewSuggestions, props: { rows: doorSuggestions, sceneNumber: reviewSceneNumber } }, { component: ExtractionReview, props: reviewExample('', doorSuggested).props }] } },
      { label: 'Two left for later (illustrative marks)', props: { item: doorGroup?.items[2] ?? null, group: partOfDoors, count: pendingCount },
        snippets: { answer: [{ component: ExtractionReview, props: reviewExample('', doorGroup?.items[2] ?? null).props }] } },
      { label: 'No mention chosen', props: { item: null, count: pendingCount } },
      { label: 'Empty', props: { item: null, count: 0 } },
    ],
  },
]

// Khaos Engine's composition (engine-v0/composition-items.json, `GET
// /v0/stories/{id}/compositions/{id}`), its list row (compositions.json, found by the item's id),
// and the Scene items' events (scene-items.json), which carry each beat's words by event id.
const engineComposition = engineCompositionItems[0] ?? null
// ILLUSTRATIVE (D62, as D74 widened it): every captured scene carries `durationMs`, so the captured
// composition with its first scene's `durationMs` removed, the shape StoryPlayer's unreadable line
// reports (#110, D-11 as amended).
const firstSceneAt = (engineComposition?.segments ?? []).findIndex((s) => s.kind === 'scene')
const unreadableSegments = (engineComposition?.segments ?? []).map((s, i) => {
  if (i !== firstSceneAt) return s
  const { durationMs: _d, ...unread } = s
  return unread
})
const engineCompositionRow = engineCompositions.compositions.find((c) => c.id === engineComposition?.id) ?? null
const engineSceneEvents = engineSceneItems.flatMap((s) => s.events)

// D62, declared: the captured composition's first four segments (three scenes and a section, with
// their ids, kinds, headings, speakers and order as captured) with every event's TIME REPLACED:
// 2 s each, back to back from 0. The capture is untimed (its story predates engine.capture.v4, so
// every durationMs is 0), and this is the timed state it cannot reach. A scene's durationMs is the
// sum of its own events, as Engine computes it; the list row's durationMs is the sum of them all.
const D62_EVENT_MS = 2000
const timedSegments = (() => {
  let at = 0
  return (engineComposition?.segments ?? []).slice(0, 4).map((segment) => {
    const events = segment.events.map((event) => {
      const placed = { ...event, startMs: at, durationMs: D62_EVENT_MS }
      at += D62_EVENT_MS
      return placed
    })
    return segment.kind === 'scene' ? { ...segment, events, durationMs: events.length * D62_EVENT_MS } : { ...segment, events }
  })
})()
export const timedComposition = engineComposition && { ...engineComposition, segments: timedSegments }
export const timedCompositionDurationMs = timedSegments.reduce((sum, s) => sum + s.events.length * D62_EVENT_MS, 0)
export { engineComposition, engineCompositionRow, engineSceneEvents }

// The Player on Khaos Engine's captured composition, placed by the kit's own buildTimeline with
// the item's characters and the Scene items' words. The playhead sits on the opening scene's first
// spoken beat; its scene text is that scene's beats. The total is the list row's durationMs.
const playerTimeline = buildTimeline(engineComposition?.segments ?? [], { characters: engineComposition?.characters ?? null, sceneEvents: engineSceneEvents })
const playerOpening = playerTimeline.segments.find((s) => s.kind === 'scene') ?? null
const playerFocus = playerOpening?.events.find((e) => e.elementType === 'dialogue') ?? null
const playerProps = {
  state: { kind: 'loaded' }, segments: engineComposition?.segments ?? [], timeline: playerTimeline,
  characters: engineComposition?.characters ?? null, sceneEvents: engineSceneEvents, durationMs: engineCompositionRow?.durationMs ?? null,
  currentSceneIndex: 0, selectedSceneIndex: 0, playingScene: playerOpening, inspected: playerOpening, focus: playerFocus,
  activeCharacterName: playerFocus?.characterName ?? '', currentTime: playerFocus?.start ?? 0,
  playing: false, scale: 10, selectedElementId: playerFocus?.elementId ?? '',
  sceneText: { kind: 'text', text: (playerOpening?.events ?? []).map((e) => e.text ?? '').join('\n\n') },
  onSelectScene: () => {}, onGoToScene: () => {}, onSelect: () => {}, onSeek: () => {}, onTogglePlay: () => {}, onScaleChange: () => {},
}

// The story player on khaosd's playback snapshot (story-playback.json): the opening scene, read,
// with its first spoken line under the playhead; Madison's portrait is the catalog's figure, since
// image bytes are not captured. Its examples are hidden (frame §2c, §6); phone-layout.test.js
// reads these props for StoryPlayback's own phone sheets.
const playbackSegments = storyPlaybackData.segments
const playbackOpening = playbackSegments[0] ?? null
const playbackLine = playbackOpening?.events.find((e) => e.elementType === 'dialogue') ?? null
const playbackSpeaker = playbackOpening?.context?.characters.find((c) => c.id === playbackLine?.characterId) ?? null
export const playbackProps = {
  state: { kind: 'loaded' }, segments: playbackSegments, current: playbackOpening, focus: playbackLine,
  portraits: playbackSpeaker ? { [playbackSpeaker.portraitReferenceId]: { state: 'ready', url: madisonFigure } } : {},
  playing: false, time: (playbackLine?.startMs ?? 0) / 1000, inspectorOpen: true,
  onNavigate: () => {}, onOpenReadings: () => {}, onFocusModeChange: () => {}, onTogglePlay: () => {}, onPreviewText: () => {}, onLeavePreview: () => {},
}

// The Story Atlas as Khaos Engine serves it (engine-v0/atlas.json, `GET /v0/stories/{id}/atlas`),
// laid out as the atlas lays it out. MADISON is selected by her Engine id.
const atlasMadisonId = engineAtlas.lenses.all.nodes.find((n) => n.kind === 'character' && n.label === 'MADISON').id
const atlasProps = {
  atlas: engineAtlas, lens: 'all', onLensChange: () => {}, onSelectRecord: () => {}, onReveal: () => {},
  onBuildAppearance: () => {}, onDesignPlace: () => {}, onActivityChange: () => {}, onOpenActivity: () => {},
}

// Illustrative Cast states on Engine's character rows and khaosd's voice catalog.
// No V2 casting/narrator/permission capture is implied; the local host owns diagnostic edits.
const castRoles = engineCharacterRows.map((row) => ({ ...row, kind: 'character', state: 'unknown' }))
// Cast legibility K6/K7: the 30 captured Gemini TTS voices with DIAGNOSTIC traits (D62/D74) laid
// over them: Gender and Age bands, a uniform Pitch, and placeholder perceived-ethnicity labels
// (labelled, unlabelled and designed). The labels are placeholders, not perceptions of these voices.
// The notes and the source wording are product's copy (product-cast-decisions §4,
// product-arch-decisions §5), passed as host copy.
const traitVoices = voicesData.filter((voice) => voice.provider === 'Gemini TTS').map((voice, i) => ({
  ...voice,
  traitGender: voice.gender ? voice.gender[0].toUpperCase() + voice.gender.slice(1) : '',
  ageBand: ['20s', '30s', '40s', '50s'][i % 4],
  ageSource: i % 4 === 0 ? 'estimated by listening, Dec 2026' : '',
  pitch: 'Medium',
  ...(i >= 27 ? { ethnicity: 'Placeholder label C', ethnicitySource: 'designed by Khaos' } : i % 3 === 0 ? { ethnicity: 'Placeholder label A', ethnicitySource: 'labelled by listening, Dec 2026' } : i % 3 === 1 ? { ethnicity: 'Placeholder label B', ethnicitySource: 'labelled by a model from the sample, Dec 2026' } : {}),
}))
const traitFields = [
  { key: 'tone', label: 'Tone', priority: 0, value: (v) => v.tone },
  { key: 'gender', label: 'Gender', priority: 2, value: (v) => v.traitGender },
  { key: 'age', label: 'Age', priority: 3, value: (v) => v.ageBand, source: (v) => v.ageSource, note: 'Some ages are estimates. Each voice\'s details give the source.' },
  { key: 'accent', label: 'Accent', priority: 4, value: (v) => v.accent },
  { key: 'pitch', label: 'Pitch', priority: 6, value: (v) => v.pitch },
  { key: 'ethnicity', label: 'Perceived ethnicity', column: false, value: (v) => v.ethnicity, source: (v) => v.ethnicitySource, note: 'Labels describe how a voice sounds to a listener, or how Khaos designed it. Each voice\'s details give the source.' },
]
const castVoice = voicesData[0] ? { voiceId: voicesData[0].id, name: voicesData[0].name, playable: Boolean(voicesData[0].sampleURL) } : null
const castFacets = [...new Set(voicesData.map((voice) => voice.tone).filter(Boolean))]
// #228: long facet menus. The capture holds 7 accents; Engine's 144-voice catalog is
// predicted at 32-37, under about 10 languages. That layout threshold is one the capture
// cannot reach (D62/D74), so these values are placeholders and say so.
const placeholderAccents = Array.from({ length: 16 }, (_, i) => `Placeholder accent ${String(i + 1).padStart(2, '0')}`)
const placeholderAccentGroups = ['A', 'B', 'C', 'D'].map((letter, g) => ({ label: `Placeholder language ${letter}`, options: placeholderAccents.slice(g * 4, g * 4 + 4) }))
// VoiceBrowser: each Gemini voice carries a placeholder accent, under its placeholder
// language. Accents 15 and 16 are carried only by two voices with no language, so they sit
// under the ungrouped heading, "Other", last.
const accentVoices = traitVoices.map((voice, i) => {
  const k = i % placeholderAccents.length
  return { ...voice, placeholderAccent: placeholderAccents[k], placeholderLanguage: k < 14 ? `Placeholder language ${'ABCD'[Math.floor(k / 4)]}` : '' }
})
const accentFields = traitFields.map((field) => (field.key === 'accent'
  ? { ...field, value: (v) => v.placeholderAccent, group: (v) => v.placeholderLanguage, filterLabel: 'Filter accents', noMatch: 'No accents match.', matchCount: (n) => (n === 1 ? '1 accent' : `${n} accents`) }
  : field))

export const fixtures = [
  // The BrandKit, one screen per axis. It was a single scroll carrying five
  // sections; the palette alone is a 20-column comparison table, so "show me
  // the radii" cost a scroll past every colour in the kit. Four screens put
  // each axis one click from any other, and the axis a reader wants is the one
  // they name — colour, type, shape — not a position in a stack.
  //
  // Tokens is not a fourth axis. It is the index: the other three are
  // predicates over the same parse, and it is the only view that shows what no
  // predicate matched. See Tokens.svelte's header.
  {
    id: 'brand-color', name: 'Color',
    section: 'brandkit', group: 'brand', kind: 'screen', component: Color,
    examples: [{ label: 'Palette', props: {} }],
  },
  {
    id: 'brand-type', name: 'Type',
    section: 'brandkit', group: 'brand', kind: 'screen', component: Type,
    examples: [{ label: 'Scale', props: {} }],
  },
  {
    // Iconography is layer 1. The BrandKit is "colour palette, fonts,
    // typography, type scale, ICONOGRAPHY, photography, logos" — so the set
    // belongs beside colour and type, not in Foundation. Choosing Phosphor over
    // another set fixes stroke weight, corner treatment and optical size across
    // every surface, which is a brand decision and is already treated as one
    // here: G35 icon sizing and G41 stroke width are recorded as belonging to
    // an icon set rather than to a component.
    //
    // ONE SHEET, not one page per glyph. Icon has a single variable — the name
    // — so a page rendering one glyph at a time answers "what does Icon do" and
    // never answers "which icon do I want", which is the only question anyone
    // opens this to ask.
    //
    // The COMPONENT is still a layer-2 Phosphor wrapper by provenance, and the
    // barrel records that. This is the sheet — WHICH SET WE CHOSE — and the
    // sheet is the destination, so it is filed where someone goes looking.
    //
    // `plays` is why the coverage gate still counts Icon: this fixture's
    // component is the sheet, so the export it exercises is declared rather
    // than inferred from the registry line.
    // Weight is an EXAMPLE, not a control inside the sheet. The canvas chrome
    // already renders a per-fixture tablist and a weight is a discrete choice,
    // so owning a SegmentedControl in the body duplicated a channel the shell
    // provides. Derived from the kit's own `weights` so the two lists cannot
    // disagree about which weights Icon accepts.
    id: 'brand-icons', name: 'Icon', kind: 'screen',
    section: 'brandkit', group: 'brand', component: IconSheet, plays: ['Icon'],
    examples: iconWeights.map((w) => ({
      label: w[0].toUpperCase() + w.slice(1),
      props: { weight: w },
    })),
  },
  {
    id: 'brand-shape', name: 'Shape',
    section: 'brandkit', group: 'brand', kind: 'screen', component: Shape,
    examples: [{ label: 'Measures', props: {} }],
  },
  {
    // The between-element measures. Two of its three subjects — grid and
    // rhythm — are not in the kit at all, and the screen states that rather
    // than drawing an invented one.
    id: 'brand-layout', name: 'Layout',
    section: 'brandkit', group: 'brand', kind: 'screen', component: Layout,
    examples: [{ label: 'Measures', props: {} }],
  },
  {
    id: 'brand-tokens', name: 'Tokens',
    section: 'brandkit', group: 'brand', kind: 'screen', component: Tokens,
    examples: [
      { label: 'All', props: {} },
      { label: 'Filtered', props: { query: 'status' } },
    ],
  },
  {
    id: 'status-pill', name: 'StatusPill',
    section: 'components', group: 'labels', kind: 'component', component: StatusPill,
    examples: [
      { label: 'Success', props: { text: 'Complete', tone: 'success', icon: 'check-circle' } },
      { label: 'Skipped', props: { text: 'Skipped', tone: 'skipped', icon: 'minus-circle' } },
    ],
  },
  {
    id: 'metric-card', name: 'MetricCard',
    section: 'components', group: 'cards', kind: 'component', component: MetricCard,
    examples: [
      { label: 'Populated', props: { value: '4.2 min', label: 'Runtime', icon: 'clock', sub: '42% of film' } },
      { label: 'Empty', props: { value: '—', label: 'Runtime', sub: 'no data yet' } },
    ],
  },
  {
    id: 'project-card', name: 'ProjectCard',
    section: 'components', group: 'cards', kind: 'component', component: ProjectCard,
    examples: [
      // Khaos Engine's captured entry and summary (engine-v0/story-entry.json and story.json).
      { label: 'Captured', props: { project: engineStoryEntry, summary: engineStory, onOpen: () => {}, onRemove: () => {} } },
      { label: 'Captured, as a link', props: { project: engineStoryEntry, summary: engineStory, href: `#${engineStoryEntry.storyId}` } },
      // The identity tint over art, keyed on the storyId. The two covered examples use the
      // SAME placeholder and take different colours, which is the behaviour the prop exists
      // for — a launcher where every story ships the same placeholder art still has to stay
      // scannable. The second is illustrative (D62): the captured entry with its id and title
      // replaced.
      { label: 'With cover', props: { cover: DEMO_COVER, coverSrcset: DEMO_COVER_SRCSET, project: engineStoryEntry, summary: engineStory, onOpen: () => {} } },
      { label: 'Cover, other story (illustrative)', props: { cover: DEMO_COVER, onOpen: () => {}, project: {
        ...engineStoryEntry, storyId: 'story_01KJXE766HRM6GHX5ECDDZVWDH', title: 'Heart of an Indie: Ignited by Story Intelligence',
      } } },
      // No summary: no count chip, and the entry's own facts still show.
      { label: 'No summary', props: { project: engineStoryEntry, onOpen: () => {} } },
      { label: 'Empty', props: { project: {} } },
      // ILLUSTRATIVE ROWS (D62/D74), declared at `storyWith` above: each is the captured entry
      // with only `extraction` replaced, one per state the capture cannot reach.
      { label: 'Not extracted (illustrative)', props: { project: storyWith({ state: 'notExtracted', key: null, pending: 0 }), onOpen: () => {} } },
      { label: 'Queued (illustrative)', props: { project: storyExtraction('admitted'), onOpen: () => {} } },
      { label: 'Extracting (illustrative)', props: { project: storyExtraction('running'), onOpen: () => {} } },
      { label: 'Extraction failed (illustrative)', props: { project: storyExtraction('failed'), onOpen: () => {} } },
      { label: 'Extraction stopped (illustrative)', props: { project: storyExtraction('abandoned'), onOpen: () => {} } },
      { label: 'No extraction (illustrative)', props: { project: storyWith(null), onOpen: () => {} } },
      { label: '12 to review (illustrative)', props: { project: storyWith({ ...engineStoryEntry.extraction, pending: 12 }), summary: engineStory, onOpen: () => {} } },
    ],
  },
  {id:'picture-timing-review',name:'PictureTimingReview',section:'components',group:'inspectors',kind:'component',component: PictureTimingReview,examples:[{label:'No conflicts',props:{repair:null}}]},
  {id:'composer-export-dialog',name:'ComposerExportDialog',section: 'screens',group: 'dataLayer',kind:'component',component: ComposerExportDialog,examples:[{label: 'Empty',props:{open:true,target:'Choose a project'}}]},
  {
    id: 'casting-summary', name: 'CastingSummary', kind: 'component', section: 'components', group: 'inspectors', component: CastingSummary,
    examples: [
      { label: 'Stored voice (illustrative; khaosd voice)', props: { state: 'named', voice: castVoice, castHref: '#diagnostic-cast' } },
      { label: 'Empty', props: { state: 'notCast' } },
      { label: 'No screenplay', props: { unavailable: true } },
    ],
  },
  {
    id: 'scene-shot-planner', name: 'SceneShotPlanner', section: 'components', group: 'inspectors', kind: 'component', component: SceneShotPlanner, examples: [
      {label:'Ready to plan',props:{beatCount:6}},
      {label:'Focused planning workspace',props:{modal:true}},
      {label:'Planning',props:{beatCount:6,busy:true}},
      {label:'Proposed plan to review',props:{beatCount:6,plan:evictionPlan,sceneLabel:evictionTitle}},
      {label:'Planning unavailable',props:{disabled:true}},
    ],
  },
  {
    // VoiceProfile (Cast legibility K7, provisional): a captured Gemini voice described in full, its
    // traits DIAGNOSTIC (D62/D74, traitVoices above); the label, note and footer are product's copy.
    id: 'voice-profile', name: 'VoiceProfile', kind: 'component', section: 'screens', group: 'storyCast', component: VoiceProfile,
    emptyNotApplicable: 'With no candidate the profile is not drawn; the cast bar says so.',
    examples: [
      { label: 'Every trait with its source (diagnostic traits)', props: { voice: traitVoices[0], fields: traitFields, label: `${traitVoices[0]?.name ?? ''} details`, footer: "Other details from Google's voice list, Dec 2026." } },
      { label: 'Tone only (illustrative state)', props: { voice: { id: traitVoices[1]?.id ?? 'voice', name: traitVoices[1]?.name ?? '', tone: traitVoices[1]?.tone }, fields: traitFields, label: `${traitVoices[1]?.name ?? ''} details`, note: 'Engine describes this voice by its tone only.' } },
    ],
  },
  {
    id: 'cast-table', name: 'CastTable', kind: 'component', section: 'screens', group: 'storyCast', component: CastTable,
    examples: [
      { label: 'Engine rows; cast unknown (illustrative state)', props: { roles: castRoles } },
      // Cast legibility K4, ILLUSTRATIVE (D62/D74): the Narrator stays under the header with no characters.
      { label: 'Narrator only, no characters (illustrative state)', props: { roles: [{ id: 'narrator', kind: 'narrator', name: 'Narrator', state: 'notCast' }] } },
      { label: 'Empty', props: { roles: [] } },
    ],
  },
  {
    id: 'cast-bar', name: 'CastBar', kind: 'component', section: 'screens', group: 'storyCast', component: CastBar,
    emptyNotApplicable: 'A bar describes one selected role; with no candidate its note line reads "Selected: none".',
    examples: [
      { label: 'Current and candidate (illustrative; khaosd voices)', props: { role: engineCharacterRows[0]?.name, current: castVoice ?? 'unknown', candidate: voicesData[1] } },
      { label: 'No candidate', props: { role: engineCharacterRows[0]?.name, current: 'unknown' } },
      { label: 'Casting: the note line holds the bar at one height (illustrative state)', props: { role: engineCharacterRows[0]?.name, current: castVoice ?? 'unknown', candidate: voicesData[1], pending: true } },
    ],
  },
  {
    id: 'cast-workspace', name: 'Cast workspace', kind: 'screen', section: 'screens', group: 'storyCast', component: CastWorkspaceFixture,
    examples: [
      { label: 'Controlled local host — illustrative; khaosd media, not Engine V2', props: { voices: voicesData, roles: castRoles, characters: engineCharacterItems } },
      { label: 'Empty', props: { voices: [], roles: [] } },
    ],
  },
  { id: 'screenplay-actions', name: 'ScreenplayActions', section: 'screens', group: 'storyScreenplay', kind: 'component', component: ScreenplayActions, emptyNotApplicable: 'A row of actions holds no content to be empty of; with no changes they show disabled, as in the first example.', examples: [
    {label:'In the header',props:{dirty:2,canUndo:true,onscenes:()=>{}}},
    {label:'Icons only, for a phone toolbar row',props:{dirty:2,canUndo:true,iconOnly:true,onscenes:()=>{}}},
    {label:'Saving',props:{dirty:2,saving:true,iconOnly:true}},
  ]},
  { id: 'screenplay-editor', name: 'ScreenplayEditor', section: 'screens', group: 'storyScreenplay', kind: 'screen', component: ScreenplayEditor, examples: [
    {label:'Title page',props:{document:screenplayDocument,title:screenplayDocument.title,fields:['credit','author','source','draftDate','contact','copyright'],page:{},selected:'title-page'}},
    {label:'Captured opening scene',props:{document:screenplayDocument,selected:screenplayDocument.scenes[0]?.id}},
    {label:'Saving',props:{document:screenplayDocument,selected:screenplayDocument.scenes[0]?.id,dirty:1,saving:true}},
    {label:'Read failure',props:{error:'The screenplay could not open.'}},
    {label:'Empty',props:{document:{...screenplayDocument,scenes:[]},selected:'title-page'}},
  ]},
  {
    id: 'shot-preview', name: 'ShotPreview', section: 'components', group: 'media', kind: 'component', component: ShotPreview, examples: [
      {label:'Unrendered direction',props:{shot:{title:'At the studio',direction:'Hold a wide view as she notices the locked door.',framing:'Wide shot'},event:{label:'Action',text:'She stops at the door.'}}},
      {label:'Chosen frame',props:{shot:{title:evictionTitle,direction:evictionAction?.text ?? '',framing:'Wide shot'},imageUrl:madisonFigure,review:'Reviewed',event:{label:'Action',text:evictionAction?.text ?? ''}}},
    ],
  },
  {id: 'voice-design-traits', name: 'VoiceDesignTraits', section: 'components', group: 'inspectors', kind: 'component', component: VoiceDesignTraits, examples: [
    {label:'No preference',props:{value:{}}},
    {label:'Mexican Spanish',props:{value:{languageCode:'es-MX',regionCode:'MX',accent:'Mexico City'}}},
    {label:'Locked while generating',props:{value:{languageCode:'es-MX',regionCode:'MX',accent:'Mexico City'},disabled:true}},
  ]},
  {id:'object-appearance-workbench',name:'ObjectAppearanceWorkbench',section: 'screens',group: 'objects',kind:'screen',component:ObjectAppearanceWorkbench,examples:[{label: 'Empty',props:{}},...artworkStates(objectWorkspace,emptyObjectBrief,'chain',objectFigure)]},
  {id:'place-appearance-workbench',name:'PlaceAppearanceWorkbench',section: 'screens',group: 'places',kind:'screen',component:PlaceAppearanceWorkbench,examples:[{label: 'Empty',props:{}},...artworkStates(placeWorkspace,emptyPlaceBrief,'apartment',DEMO_COVER),{label:'Suggestion in progress',props:{workspace:placeWorkspace,brief:emptyPlaceBrief,refining:true}},{label:'Structure first (illustrative: the app composes the floor plan)',props:{workspace:placeWorkspace,brief:emptyPlaceBrief,mode:'structure'},snippets:{structure:[{component:EmptyState,props:{title:'Floor plan',icon:'map-pin'}}]}}]},
  {
    id: 'character-appearance-workbench', name:'CharacterAppearanceWorkbench',section: 'screens',group: 'characters',kind:'screen',component: CharacterAppearanceWorkbench,examples:[
      {label: 'Empty',props:{}},
      {label:'Look proposals with locks',props:{workspace:madisonWorkspace,brief:emptyBrief,look:madisonLook,lookLocks:{form:true,hair:true}}},
      {label:'Generating a sheet',props:{workspace:{...madisonWorkspace,hasActiveJobs:true,jobs:[{id:'job-sheet-1',requestId:'request-sheet-1',state:'running',publication:'pending'}]},brief:emptyBrief,generationRequestId:'request-sheet-1',generationPurpose:'characterSheet',busy:true}},
      {label:'Version ready to review',props:{workspace:{...madisonWorkspace,candidates:[madisonSheet('sheet-2','Sheet two','unreviewed',false),madisonSheet('sheet-1','Sheet one','reviewed',true)],jobs:[{id:'job-sheet-2',requestId:'request-sheet-2',revisionId:'sheet-2',state:'succeeded',publication:'saved'}]},brief:emptyBrief,candidateId:'sheet-1',generationRequestId:'request-sheet-2',generationPurpose:'characterSheet',imageURLs:madisonImageURLs,mediaUrl:madisonFigure}},
      {label:'Unsaved edits',props:{workspace:{...madisonWorkspace,candidates:[madisonSheet('sheet-1','Sheet one','reviewed',true)]},brief:emptyBrief,candidateId:'sheet-1',imageURLs:madisonImageURLs,mediaUrl:madisonFigure,look:madisonLook,dirty:true}},
      {label:'Not ready to generate',props:{workspace:{...madisonWorkspace,generationReady:false},brief:emptyBrief}},    ],
  },
  {
    id: 'shot-inspector', name: 'ShotInspector', section: 'components', group: 'inspectors', kind: 'component', component: ShotInspector, examples: [
      {label: 'No authored shots', props: {shot:null}},
      {label: 'Directed, no frames yet', props: {shot:evictionShot([], ''), sceneLabel:evictionTitle, generationReady:true}},
      {label: 'Frames to review', props: {shot:evictionShot(evictionFrames, 'frame-1'), previewId:'frame-2', sceneLabel:evictionTitle, generationReady:true}},
      {label: 'Generating a frame', props: {shot:evictionShot(evictionFrames.slice(0, 1), 'frame-1'), previewId:'frame-1', sceneLabel:evictionTitle, generationReady:true, busy:true, generating:true}},
      {label: 'Timing unresolved', props: {shot:evictionShot([], '', {start:null, timingStatus:'unresolved'}), sceneLabel:evictionTitle}},
      {label: 'Unsaved direction', props: {shot:evictionShot(evictionFrames.slice(0, 1), 'frame-1'), previewId:'frame-1', sceneLabel:evictionTitle, generationReady:true, dirty:true}},
    ],
  },
  {
    id: 'voice-design-panel', name: 'VoiceDesignPanel',
    section: 'components', group: 'inspectors', kind: 'component', component: VoiceDesignPanel,
    examples: [
      { label: 'Ready', props: { instruct: premiumVoice?.description ?? '', text: '' } },
      { label: 'Generating', props: { instruct: premiumVoice?.description ?? '', text: evictionAction?.text ?? '', result: { src: '', generating: true } } },
    ],
  },
  {
    id: 'voice-clone-panel', name: 'VoiceClonePanel',
    section: 'components', group: 'inspectors', kind: 'component', component: VoiceClonePanel,
    examples: [
      { label: 'Ready', props: { refAudio: '', refText: '', text: '' } },
      { label: 'With engine languages', props: { refAudio: '', refText: '', text: evictionAction?.text ?? '', languages: voiceLanguages } },
      { label: 'Generating', props: { refAudio: '', refText: '', text: evictionAction?.text ?? '', result: { src: '', generating: true } } },
    ],
  },
  {
    id: 'dialogue-composer', name: 'DialogueComposer',
    section: 'components', group: 'inspectors', kind: 'component', component: DialogueComposer,
    examples: [
      { label: 'Ready', props: { script: dialoguesData.slice(0, 3).map((d) => `${d.character}: ${d.text}`).join('\n'), pauseSeconds: 0.5 } },
      { label: 'Empty script', props: { script: '' } },
      { label: 'Generating', props: { script: dialoguesData.slice(0, 3).map((d) => `${d.character}: ${d.text}`).join('\n'), pauseSeconds: 0.5, result: { src: '', generating: true } } },
    ],
  },
  {
    id: 'voice-preset-panel', name: 'VoicePresetPanel',
    section: 'screens', group: 'voicesWindow', kind: 'screen', component: VoicePresetPanel,
    examples: [
      { label: 'Speakers', props: { speakers: [{ id: 'vivian', name: 'Vivian' }, { id: 'ryan', name: 'Ryan' }], ongenerate: () => {} } },
      { label: 'Empty', props: { speakersReason: "khaosd doesn't list its preset speakers yet. Requested." } },
    ],
  },
  {
    id: 'sound-studio', name: 'SoundStudio',
    section: 'screens', group: 'voicesWindow', kind: 'screen', component: SoundStudio,
    // musicLimits is illustrative: the host supplies the engine's own bounds.
    examples: [
      { label: 'Empty', props: { onSfx: () => {}, onMusic: () => {}, musicLimits: { maxDurationSeconds: 90, maxSteps: 12 } } },
      { label: 'With takes', props: {
        onSfx: () => {}, onMusic: () => {}, musicLimits: { maxDurationSeconds: 90, maxSteps: 12 },
        sfxTakes: [
          { id: 's2', label: 'Take 2', createdAt: '2026-09-30T20:02:00Z', voiceName: 'A campfire crackling in a quiet forest at night' },
          { id: 's1', label: 'Take 1', createdAt: '2026-09-30T20:01:00Z', voiceName: 'A campfire crackling in a quiet forest at night' },
        ],
      } },
      { label: 'Engine not ready', props: { onSfx: () => {}, onMusic: () => {}, musicLimits: { maxDurationSeconds: 90, maxSteps: 12 }, sfxReason: 'The sound-effects engine is not running. Start it in Setup.' } },
    ],
  },
  {
    id: 'voice-studio', name: 'VoiceStudio',
    section: 'screens', group: 'voicesWindow', kind: 'screen', component: VoiceStudio,
    examples: [
      { label: 'Empty', props: {} },
      { label: 'Workbench, no takes yet', props: { modes: ['Design', 'Clone'], takes: [], saveReason: 'Generate a take first, so you keep a voice you have heard.' } },
      { label: 'Workbench, auditioning', props: {
        modes: ['Design', 'Clone'],
        takes: [
          { id: 't2', label: 'Take 2', createdAt: '2026-09-30T13:52:00Z', voiceName: 'a strong Black American woman with a commanding…' },
          { id: 't1', label: 'Take 1', createdAt: '2026-09-30T13:50:00Z', voiceName: 'a strong Black American woman with a commanding…' },
        ],
        saveReason: 'khaosd cannot save a voice yet. Saving is requested from the engine.',
      } },
      // D90 lock mode. Illustrative (D62): the vendored data holds no designed voice, so the
      // name and description are made up; the takes are `illustrativeTakes`, speaking
      // Madison's vendored lines: one of a single sentence, and her first, which has three.
      { label: 'Lock, no take yet', props: { lockVoice: lockingVoice, takes: [], onLock: () => {} } },
      { label: 'Lock, auditioning', props: {
        lockVoice: lockingVoice, onLock: () => {}, onChooseTake: () => {},
        takes: takesAfter(2).map((take) => ({ ...take, text: lockLine?.text ?? '' })),
      } },
      { label: 'Lock, a take of several sentences', props: {
        lockVoice: lockingVoice, onLock: () => {},
        takes: takesAfter(1).map((take) => ({ ...take, text: takeLine?.text ?? '' })),
      } },
      { label: 'Lock, already locked', props: {
        lockVoice: { ...lockingVoice, locked: true }, onLock: () => {},
        takes: takesAfter(2).map((take) => ({ ...take, text: lockLine?.text ?? '' })),
      } },
    ],
  },
  {
    id: 'labeled-pill', name: 'LabeledPill', kind: 'component', section: 'components', group: 'labels', component: LabeledPill,
    examples: [
      { label: 'Populated', props: { label: 'Mood', value: 'Skeptical', tone: 'warning' } },
      { label: 'Neutral', props: { label: 'Type', value: 'Protagonist', tone: 'neutral' } },
    ],
  },
  {
    // The inline metadata run (#56, D63). `label` is the point of the atom, not
    // a nicety: Icon is aria-hidden by contract, so an unlabelled item announces
    // a bare value — the "Unlabelled" example is the shape every hand-rolled
    // copy has, sitting one tab away from the labelled one so the difference is
    // audible rather than described.
    //
    // The last two examples are D63's two-strips adoption instruction, which is
    // a footer holding two runs:
    //   <footer class="strip"><MetaStrip items={context}/><MetaStrip items={[time]}/></footer>
    // The registry renders one component per entry, so the composition appears
    // as its two runs on adjacent tabs rather than side by side in one frame.
    id: 'meta-strip', name: 'MetaStrip', kind: 'component', section: 'components', group: 'labels', component: MetaStrip,
    examples: [
      { label: 'Populated', props: { items: metaItems(
        { icon: 'film-slate', label: 'Scene', text: openingSegment.label },
        { icon: 'user', label: 'Character', text: openingSpeaker },
        { label: 'Time', text: `${timecode(44)} / ${timecode(storyDuration)}`, numeric: true },
      ) } },
      { label: 'No icons', props: { items: metaItems(
        { label: 'Scene', text: openingSegment.label },
        { label: 'Character', text: openingSpeaker },
      ) } },
      { label: 'Unlabelled', props: { items: metaItems(
        { icon: 'film-slate', text: openingSegment.label },
        { icon: 'user', text: openingSpeaker },
      ) } },
      { label: 'Two strips · context', props: { items: metaItems(
        { icon: 'film-slate', label: 'Scene', text: openingSegment.label },
        { icon: 'user', label: 'Character', text: openingSpeaker },
      ) } },
      { label: 'Two strips · transport', props: { items: metaItems(
        { label: 'Time', text: `${timecode(44)} / ${timecode(storyDuration)}`, numeric: true },
      ) } },
      { label: 'Empty', props: { items: [] } },
    ],
  },
  {
    id: 'facet-menu', name: 'FacetMenu', kind: 'component', section: 'foundation', group: 'adopted', component: FacetMenu,
    emptyNotApplicable: 'Hosts omit facets with fewer than two supplied distinct values.',
    examples: [
      { label: 'khaosd supplied tones', props: { label: 'Tone', options: castFacets } },
      { label: 'Chosen (illustrative state)', props: { label: 'Tone', options: castFacets, values: castFacets.slice(0, 1) } },
      // Cast legibility K5 (provisional): three or more chosen values summarised by count; every value stays in the name.
      // Cast legibility K6 (provisional): product's Perceived ethnicity note, as host copy, outside the menu.
      { label: 'With a host note (illustrative state)', props: { label: 'Perceived ethnicity', options: ['Placeholder label A', 'Placeholder label B'], note: 'Labels describe how a voice sounds to a listener, or how Khaos designed it. Each voice\'s details give the source.' } },
      { label: 'Count summary, three chosen (illustrative state)', props: { label: 'Tone', options: castFacets, values: castFacets.slice(0, 3), summary: 'count' } },
      // #228: above 12 options the filtered variant groups values under host headings (placeholders, D62/D74).
      { label: 'Grouped, long (illustrative state)', props: { label: 'Accent', groups: placeholderAccentGroups, filterLabel: 'Filter accents', noMatch: 'No accents match.', matchCount: (n) => (n === 1 ? '1 accent' : `${n} accents`) } },
    ],
  },
  {
    id: 'editable-field', name: 'EditableField', kind: 'component', section: 'foundation', group: 'adopted', component: EditableField,
    examples: [
      { label: 'Populated', props: { label: 'Summary', value: 'A courier who stopped counting trips.' } },
      { label: 'Empty', props: { label: 'Summary', value: '' } },
    ],
  },
  {
    id: 'selectable-row', name: 'SelectableRow', kind: 'component', section: 'components', group: 'rows', component: SelectableRow,
    examples: [
      { label: 'Selected', props: { title: 'INT. WAREHOUSE — NIGHT', subtitle: 's1', icon: 'film-slate', selected: true } },
      { label: 'Idle', props: { title: 'EXT. DOCKS — DAY', subtitle: 's2', icon: 'film-slate', selected: false } },
      // The four kinds Review lists, at the sidebar's thumbnail size: one frame,
      // one glyph each. Read them together in light and dark.
      { label: 'Review: character', props: { title: 'MADISON', subtitle: 'In the action', thumb: 'MADISON', thumbKind: 'person' } },
      { label: 'Review: place', props: { title: 'the bedroom', subtitle: 'Mentioned', thumb: 'the bedroom', thumbKind: 'location' } },
      { label: 'Review: object', props: { title: 'vodka', subtitle: 'Mentioned', thumb: 'vodka', thumbKind: 'object' } },
      { label: 'Review: relationship', props: { title: 'Jetta → Madison', subtitle: 'Relationship', thumb: 'Jetta → Madison', thumbKind: 'relation' } },
    ],
  },
  {
    id: 'empty-state', name: 'EmptyState', kind: 'component', section: 'components', group: 'feedback', component: EmptyState,
    examples: [
      { label: 'Populated', props: { title: 'No scenes', description: 'Parse the screenplay to see its scenes here.', icon: 'film-slate' } },
    ],
  },
  {
    id: 'section-header', name: 'SectionHeader', kind: 'component', section: 'components', group: 'labels', component: SectionHeader,
    examples: [
      { label: 'Populated', props: { eyebrow: 'Local engine', title: 'Projects' } },
      // StoryAtlas heads its Jobs section this way: an eyebrow, no title, so no heading (#76).
      { label: 'Eyebrow only', props: { eyebrow: 'Jobs' } },
    ],
  },
  {
    // Brand content, not a building block: KhaosLogo.svelte:2-6 — "The Khaos
    // brand mark ... vendored from khaos-ui/brand ... Do not edit the path."
    // It sat in `atoms` by group membership alone; judged per item it belongs
    // beside the BrandKit.
    //
    // And on the `assets` shelf within it, not with the specimens. Color, Type,
    // Shape and Tokens are views OF the kit — each a predicate over the same
    // token parse. The mark is not a view of anything; it is an artifact the
    // kit ships. It shared a shelf with them only because BrandKit had one.
    id: 'khaos-logo', name: 'KhaosLogo', kind: 'component', section: 'brandkit', group: 'assets', component: KhaosLogo,
    examples: [
      { label: '48', props: { size: 48 } },
      { label: '24', props: { size: 24 } },
    ],
  },
  {
    // The provider marks, on the `assets` shelf for the same reason KhaosLogo is
    // on it: an artifact the kit ships, not a view of the kit. Color, Type and
    // Tokens are each a predicate over the token parse; a logo is not a
    // predicate over anything.
    //
    // A SHEET, not one page per mark — the question anyone opens this to ask is
    // "which providers do we have artwork for", and a page that renders one mark
    // at a time never answers it. Same reasoning IconSheet records for glyphs.
    //
    // One example only. The sheet takes no props: everything it shows is derived
    // from the shipped marks and the live voice capture, so a variant would be a
    // control over nothing.
    id: 'brand-providers', name: 'Providers', kind: 'screen',
    section: 'brandkit', group: 'assets', component: ProviderSheet,
    plays: ['ProviderBadge'],
    examples: [{ label: 'Sheet', props: {} }],
  },
  {
    id: 'gallery', name: 'Gallery', kind: 'component', section: 'components', group: 'media', component: Gallery,
    examples: [
      { label: 'Populated', props: { name: 'Desmond', images: [
        { caption: 'Front', gender: 'male', age: 'adult' },
        { caption: 'Profile', gender: 'male', age: 'adult' },
        { caption: 'Costume', gender: 'male', age: 'adult' },
        { caption: 'Expression', gender: 'male', age: 'adult' },
      ] } },
      { label: 'Empty', props: { images: [] } },
    ],
  },
  {
    id: 'audio-playback', name: 'AudioPlayback', kind: 'component', section: 'components', group: 'media', component: AudioPlayback,
    examples: [
      { label: 'Voice sample', props: { src: premiumVoice?.sampleURL ?? '', label: premiumVoice?.name ?? 'Voice sample' } },
      // The captured take's peaks (data/scene-read.json). Its audio is not committed, so the
      // transport is disabled; the waveform draws behind the scrubber all the same.
      { label: 'With peaks (captured)', props: { src: '', label: sceneReadData.take.label, peaks: sceneReadData.take.peaks } },
      // P1-U4: the peaks read failed and the clip did not. The message is khaosd's own wording
      // for a non-WAV generation (khaos-manager cmd/khaosd/synth.go, AUDIO_NOT_DECODABLE); the
      // audio is the live voice sample, so the transport genuinely plays.
      { label: 'Peaks failed', props: { src: premiumVoice?.sampleURL ?? '', label: premiumVoice?.name ?? 'Voice sample', peaksError: peaksFailure } },
      { label: 'Empty', props: { src: '' } },
      // #202: a bundled sample (public/samples/), placed at 2 s before it is played, as a
      // host resuming a read does; illustrative.
      { label: 'Resume at 2 s (illustrative clip)', props: { src: 'samples/female.m4a', label: 'Sample read', resumeAt: 2 } },
    ],
  },
  {
    // Waveform (P1-U1): a recording's peaks as khaosd serves them. The first two are
    // CAPTURED (data/scene-read.json): a scene read's peaks and its last line's take. The
    // third is ILLUSTRATIVE (D62): a v1 document, peaks khaosd never serves — the state
    // a capture cannot reach.
    id: 'waveform', name: 'Waveform', kind: 'component', section: 'components', group: 'media', component: Waveform,
    examples: [
      { label: 'Scene read (captured)', props: { peaks: sceneReadData.readPeaks, from: 0, to: readSeconds } },
      { label: 'Line take (captured)', props: { peaks: sceneReadData.take.peaks, from: 0, to: peakSeconds(sceneReadData.take.peaks) } },
      { label: 'Unreadable peaks', props: { peaks: { version: 1, channels: 1, sample_rate: 24000, samples_per_pixel: 240, bits: 8, length: 0, data: [] }, from: 0, to: 1 } },
    ],
  },
  {
    // The first adopted component — Ark UI's Menu, dressed in BrandKit tokens.
    //
    // It was the shell's workspace switcher; the banner now uses
    // SegmentedControl instead, so Menu is currently on the shelf without an
    // in-app caller. It stays: the shelf records what has been adopted, and
    // removing a working adopted primitive because the shell stopped calling it
    // would make the shelf track usage rather than provenance.
    id: 'menu', name: 'Menu', kind: 'component', section: 'foundation', group: 'adopted', component: Menu,
    examples: [
      { label: 'Workspace', props: {
        label: 'Workspace', value: 'system',
        items: [
          { value: 'system', label: 'System' },
          { value: 'screens', label: 'Screens' },
          { value: 'flows', label: 'Flows' },
          { value: 'playground', label: 'Playground' },
        ],
      } },
      { label: 'Single item', props: {
        label: 'Theme', value: 'dark',
        items: [{ value: 'dark', label: 'Dark' }],
      } },
      // #223 — captured voice data; see the declaration at `menuVoiceItems`.
      { label: 'Grouped by provider', props: {
        label: 'Voice', value: menuFirstVoice('openai'), items: menuVoiceItems,
      } },
      { label: 'Current value unavailable', props: {
        label: 'Voice', value: menuFirstVoice('kittentts'), items: menuVoiceItems,
      } },
      { label: 'Stored value outside items', props: {
        label: 'Voice',
        value: menuStoredElsewhere?.voiceProfileId ?? '',
        currentLabel: menuStoredElsewhere?.voiceProfileName ?? '',
        items: menuVoiceItems,
      } },
      { label: 'Disabled', props: {
        label: 'Voice', value: menuFirstVoice('openai'), items: menuVoiceItems, disabled: true,
      } },
      { label: 'Current value unavailable, no reason', props: {
        label: 'Voice', value: menuFirstVoice('elevenlabs'), items: menuVoiceItems,
      } },
    ],
  },
  {
    // Ark UI's Segment Group. In use as the banner's workspace switcher
    // (App.svelte), so by the same rule that put Menu on the shelf it belongs
    // here too — an adopted primitive the shell depends on, absent from the
    // adopted shelf, would make the catalog understate what it runs on.
    id: 'segmented-control', name: 'SegmentedControl', kind: 'component',
    section: 'foundation', group: 'adopted', component: SegmentedControl,
    examples: [
      { label: 'Workspace', props: {
        label: 'Workspace', value: 'system',
        items: [
          { value: 'system', label: 'System' },
          { value: 'screens', label: 'Screens' },
          { value: 'flows', label: 'Flows' },
          { value: 'playground', label: 'Playground' },
        ],
      } },
      { label: 'Two options', props: {
        label: 'Theme', value: 'dark',
        items: [{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }],
      } },
    ],
  },

  // ---- the nine that had drifted out of the catalog -------------------------
  //
  // Every one of these shipped in the library between 2026-08-14 and 08-16 and
  // never reached this registry: the story-coverage gate watched Storybook and
  // nothing watched the catalog, so `check-stories` stayed green at 37/37 while
  // the catalog sat at 28. `npm run check-catalog` was added as the other half of
  // that pair, and outlived it — Storybook was retired in D61 and this is now the
  // only coverage gate there is.

  {
    // A label above its content. This fixture passes props only, so the slot
    // below the label renders empty and the example is label-only. That is a gap
    // in the fixture, not a limit of the canvas: `snippets.children` is supported
    // (see the Settings examples) and this one could carry a snippet.
    //
    // It said "the composed view is in Storybook" until D61 retired Storybook.
    // There is no composed view anywhere now, which is what makes filling this
    // in worth doing.
    id: 'labeled-field', name: 'LabeledField', kind: 'component', section: 'components', group: 'labels', component: LabeledField,
    examples: [
      { label: 'Labelled', props: { label: 'Logline' } },
      { label: 'No label', props: { label: '' } },
    ],
  },
  {
    id: 'play-toggle', name: 'PlayToggle', kind: 'component', section: 'components', group: 'media', component: PlayToggle,
    emptyNotApplicable: 'A glyph describes one voice; no sample is its unavailable state.',
    examples: [
      { label: 'Stopped (illustrative state)', props: { voiceId: castVoice?.voiceId, name: castVoice?.name, playable: castVoice?.playable } },
      { label: 'No sample (illustrative state)', props: { name: castVoice?.name, playable: false } },
      // Cast legibility K4 (provisional): the voice cell's label, wrapped at spaces and never ellipsized.
      { label: 'Wrapping voice-cell label (illustrative state)', props: { voiceId: castVoice?.voiceId, name: castVoice?.name, playable: castVoice?.playable, wrapLabel: true, children: buttonLabel(castVoice?.name ?? '') } },
    ],
  },
  {
    // KP4 (#188). A controlled view: every state and word is the host's. The
    // position, elapsed time, skips, status and names below are illustrative
    // states (D62/D74); no captured story data is altered and no player runs.
    id: 'transport-strip', name: 'TransportStrip', kind: 'component', section: 'components', group: 'media', component: TransportStrip,
    examples: [
      { label: 'Stopped (illustrative state)', props: { position: '66 lines · 5:12 chosen', playName: 'Play from here: chosen takes from line 34, AI-generated', caption: 'Voices are AI-generated.' } },
      { label: 'Playing (illustrative state)', props: { state: 'playing', position: 'Scene 12 of 61 · line 34 of 66', elapsed: '0:42', skipped: 2, stopName: 'Stop the chosen takes, AI-generated', caption: 'Voices are AI-generated.' } },
      { label: 'Busy, stale (illustrative state)', props: { state: 'busy', position: 'Scene 12 of 61 · line 35 of 66', elapsed: '0:47', status: 'stale' } },
      { label: 'Unavailable (illustrative state)', props: { disabledReason: 'No line has a chosen take yet. Choose a take to play the story from here.' } },
      { label: 'Unavailable, reason as description only (illustrative state)', props: { disabledReason: 'No line has a chosen take yet. Choose a take to play the story from here.', reasonVisible: false } },
    ],
  },
  {
    // The entity portrait. No `src` in either example on purpose: KSPD stores
    // no reference imagery yet (khaos-parser#40), so the fallback — monogram
    // for a person, icon for a place — is the state the app actually renders.
    id: 'portrait', name: 'Portrait', kind: 'component', section: 'components', group: 'media', component: Portrait,
    examples: [
      { label: 'Person', props: { name: desmond.name, identity: 'Protagonist', kind: 'person' } },
      { label: 'Place', props: { name: locationsData[0]?.name ?? '', identity: 'Location', kind: 'location', aspect: '4 / 3' } },
      { label: 'Object', props: { name: 'vodka', identity: 'Object', kind: 'object' } },
      { label: 'Relationship', props: { name: 'Jetta and Madison', identity: 'Relationship', kind: 'relation' } },
      // #23. The demographics three components passed and this one silently
      // dropped. The kit ships the twelve silhouettes now, so these need no
      // resolver — each sits on its own identity colour, which is why the
      // template survived rather than being replaced.
      { label: 'Figure (male)', props: { name: desmond.name, identity: desmond.id, gender: 'male', age: 'adult' } },
      { label: 'Figure (female)', props: { name: 'Jetta', identity: 'Jetta', gender: 'female', age: 'young' } },
      // 21 of 27 characters in the real data carry no demographics at all, so
      // this is the one seen most.
      { label: 'Figure (unknown)', props: { name: 'Fifth', identity: 'Fifth' } },
      { label: 'App-supplied set', props: { name: desmond.name, identity: desmond.id, gender: 'male', age: 'adult', figureFor: demoFigureFor } },
    ],
  },
  {
    id: 'provider-mark', name: 'ProviderMark',
    kind: 'component', section: 'components', group: 'labels', component: ProviderMark,
    examples: [
      // Resolved by engine id — the #178 split. The label is the caller's
      // problem; this draws the artwork and nothing else.
      { label: 'By id', props: { providerId: 'openai' } },
      { label: 'By name', props: { provider: 'ElevenLabs' } },
      // A provider the kit ships no artwork for. The neutral plug, never an
      // invented brand mark.
      { label: 'No artwork', props: { providerId: 'ollama' } },
      // The case #179 hit: khaosd's title is not a lookup key, so passing it
      // alone draws the placeholder. Passing the id fixes it.
      { label: 'A title is not a key', props: { provider: 'OpenAI Platform' } },
      { label: 'A caller-chosen fallback', props: { providerId: 'suno', fallbackIcon: 'music-notes' } },
    ],
  },
  {
    // Which engine synthesised a voice, and at what tier. Both rows are real
    // entries from the voice catalog (voices.json).
    id: 'provider-badge', name: 'ProviderBadge', kind: 'component', section: 'components', group: 'labels', component: ProviderBadge,
    examples: [
      { label: 'Premium', props: { provider: premiumVoice?.provider ?? '', qualityTier: premiumVoice?.qualityTier ?? '' } },
      { label: 'Standard', props: { provider: standardVoice?.provider ?? '', qualityTier: standardVoice?.qualityTier ?? '' } },
    ],
  },
  {
    // #237. The labels are the review surface's verdict row and the offline
    // banner's remedy (khaos-app review-surface design §5, §8). The kit had no
    // button, so khaos-app drew native ones; these are what they become.
    id: 'button', name: 'Button', kind: 'component', section: 'components', group: 'fields', component: Button,
    examples: [
      { label: 'Primary', props: { variant: 'primary', children: buttonLabel('Bind') } },
      { label: 'Secondary', props: { variant: 'secondary', children: buttonLabel('Leave unresolved') } },
      { label: 'Primary wrap — illustrative layout stress; not a captured name/action', props: { variant: 'primary', wrap: true, icon: 'check', children: buttonLabel(escapeHtml(buttonStressSpaced)) } },
      { label: 'Secondary unbroken wrap — illustrative layout stress; not a captured name/action', props: { variant: 'secondary', wrap: true, children: buttonLabel(escapeHtml(buttonStressWord)) } },
      { label: 'Text', props: { variant: 'text', children: buttonLabel('On-device Engines') } },
      { label: 'Tool', props: { variant: 'tool', icon: 'scissors', title: 'Split selected shot at playhead', children: buttonLabel('Split') } },
      { label: 'Icon', props: { variant: 'secondary', icon: 'arrow-clockwise', children: buttonLabel('Check again') } },
      { label: 'Disabled', props: { variant: 'primary', disabled: true, children: buttonLabel('Bind') } },
      { label: 'Disabled secondary', props: { variant: 'secondary', disabled: true, children: buttonLabel('Refuse this answer') } },
      { label: 'Link', props: { variant: 'secondary', icon: 'github-logo', href: 'https://github.com/settings/installations', target: '_blank', rel: 'noopener', children: buttonLabel('Manage on GitHub') } },
    ],
  },
  {
    // The lists' filter box. `shown`/`total` drive the count caption; both null
    // suppresses it entirely, which is the un-filtered state.
    id: 'filter-field', name: 'FilterField', kind: 'component', section: 'components', group: 'fields', component: FilterField,
    examples: [
      { label: 'Filtering', props: { label: 'Filter scenes', placeholder: 'Filter scenes…', value: 'INT.', shown: scenesData.filter((s) => s.slugline.startsWith('INT.')).length, total: scenesData.length } },
      { label: 'Empty', props: { label: 'Filter scenes', placeholder: 'Filter scenes…', value: '', shown: null, total: null } },
    ],
  },
  {
    // Khaos Cloud's sign-in and account screens. No khaosd data feeds these, so
    // the email values are empty and the error and hint text is ILLUSTRATIVE STATE (D62).
    // The disabled and readonly examples use the project name already captured in
    // FormSheet's Rename example (#260).
    id: 'text-field', name: 'TextField', kind: 'component', section: 'components', group: 'fields', component: TextField,
    examples: [
      { label: 'Email', props: { label: 'Email', type: 'email', name: 'email', autocomplete: 'email', required: true, value: '' } },
      { label: 'With hint', props: { label: 'Display name', name: 'name', autocomplete: 'nickname', hint: 'Shown to collaborators on shared projects.', value: '' } },
      { label: 'Invalid', props: { label: 'Email', type: 'email', name: 'email', autocomplete: 'email', required: true, value: 'k@', error: 'Enter a full email address.' } },
      { label: 'Disabled while saving', props: { label: 'Name', name: 'name', value: 'Broken in Four Places', disabled: true } },
      { label: 'Read-only', props: { label: 'Name', name: 'name', value: 'Broken in Four Places', readonly: true } },
    ],
  },
  {
    // Khaos Cloud's admin usage range (K1). No khaosd data feeds it, so the days,
    // bounds and error text are ILLUSTRATIVE STATE (D62).
    //
    // DateField writes no message of its own. On a refused day it calls
    // `oninvalid({ typed, reason })` at commit, and the HOST words `error` from
    // the reason. The error below is an example of host wording, not the kit's.
    id: 'date-field', name: 'DateField', kind: 'component', section: 'components', group: 'fields', component: DateField,
    examples: [
      { label: 'Empty', props: { label: 'From', value: '' } },
      { label: 'Bounded', props: { label: 'To', value: '2026-11-04', min: '2026-10-01', max: '2026-11-04' } },
      { label: 'Invalid (host-worded error)', props: { label: 'To', value: '2026-09-30', min: '2026-10-01', error: 'Pick a day on or after Oct 1.' } },
    ],
  },
  {
    // Khaos Cloud's multiline fields. The text is ILLUSTRATIVE STATE (D62).
    id: 'text-area-field', name: 'TextAreaField', kind: 'component', section: 'components', group: 'fields', component: TextAreaField,
    examples: [
      { label: 'Empty', props: { label: 'Notes', name: 'notes', value: '' } },
      { label: 'With hint', props: { label: 'Logline', name: 'logline', rows: 2, hint: 'One or two sentences. Cmd+Enter saves.', value: '' } },
      { label: 'Invalid', props: { label: 'Logline', name: 'logline', rows: 2, required: true, value: '', error: 'Add a logline before saving.' } },
      // #190 (KP6): the soft count Alpine's direction field uses. The texts are captured: a
      // parenthetical from composition.json and the first dialogue.json line past 300 characters.
      // The limit of 300 is the issue's example, not Engine's.
      { label: 'Soft count', props: { label: 'Direction', name: 'direction', rows: 2, limit: 300, value: countedDirection } },
      { label: 'Over the limit (input not blocked)', props: { label: 'Direction', name: 'direction', rows: 2, limit: 300, value: overLimitText } },
    ],
  },
  {
    // Backfilled from Khaos Cloud. Names, emails and files are ILLUSTRATIVE STATE (D62).
    id: 'file-picker', name: 'FilePicker', kind: 'component', section: 'components', group: 'fields', component: FilePicker,
    examples: [
      { label: 'Secondary', props: { label: 'Upload a screenplay', accept: '.fountain,.fdx,.pdf' } },
      { label: 'Quiet', props: { label: 'Replace file', accept: '.fountain', quiet: true } },
      { label: 'Disabled', props: { label: 'Upload a screenplay', accept: '.fountain', disabled: true } },
    ],
  },
  {
    id: 'avatar', name: 'Avatar', kind: 'component', section: 'components', group: 'labels', component: Avatar,
    examples: [
      { label: 'From a name', props: { name: 'Ada Lovelace', email: 'ada@example.com' } },
      { label: 'From an email', props: { name: '', email: 'writer@example.com' } },
      { label: 'Large', props: { name: 'Ada Lovelace', email: 'ada@example.com', size: 48 } },
    ],
  },
  {
    id: 'account-menu', name: 'AccountMenu', kind: 'component', section: 'components', group: 'shell', component: AccountMenu,
    examples: [
      { label: 'Named', props: { name: 'Ada Lovelace', email: 'ada@example.com', places: [{ label: 'Settings', href: '#settings', icon: 'gear-six' }, { label: 'Account', href: '#account', icon: 'user' }] } },
      { label: 'Small, in a 28px toolbar', props: { name: 'Ada Lovelace', email: 'ada@example.com', size: 24, places: [{ label: 'Settings', href: '#settings', icon: 'gear-six' }, { label: 'Account', href: '#account', icon: 'user' }] } },
      { label: 'Email only', props: { name: '', email: 'writer@example.com', places: [{ label: 'Account', href: '#account', icon: 'user' }] } },
    ],
  },
  {
    id: 'drawer', name: 'Drawer', kind: 'component', section: 'components', group: 'shell', component: Drawer,
    examples: [
      { label: 'Activity', props: { title: 'Activity' }, snippets: { children: [{ component: EmptyState, props: { title: 'Nothing yet', description: 'Imports, runs and edits show here.', icon: 'clock-counter-clockwise' } }] } },
    ],
  },
  {
    id: 'form-sheet', name: 'FormSheet', kind: 'component', section: 'components', group: 'shell', component: FormSheet,
    examples: [
      { label: 'Rename', props: { title: 'Rename project', modal: false }, snippets: { children: [{ component: TextField, props: { label: 'Name', name: 'name', value: 'Broken in Four Places' } }, { component: Button, props: { label: 'Save' } }] } },
    ],
  },
  {
    id: 'password-field', name: 'PasswordField', kind: 'component', section: 'components', group: 'fields', component: PasswordField,
    examples: [
      { label: 'Sign in', props: { label: 'Password', name: 'password', autocomplete: 'current-password', required: true, value: '' } },
      { label: 'New password', props: { label: 'New password', name: 'password', autocomplete: 'new-password', required: true, hint: 'At least 12 characters.', value: '' } },
      { label: 'Invalid', props: { label: 'New password', name: 'password', autocomplete: 'new-password', required: true, hint: 'At least 12 characters.', value: 'short', error: 'Use at least 12 characters.' } },
    ],
  },
  {
    id: 'code-field', name: 'CodeField', kind: 'component', section: 'components', group: 'fields', component: CodeField,
    examples: [
      { label: 'Empty', props: { label: 'Confirmation code', name: 'code', hint: 'Sent to your email address.', value: '' } },
      { label: 'Part entered', props: { label: 'Authenticator code', name: 'code', value: '418' } },
      { label: 'Invalid', props: { label: 'Confirmation code', name: 'code', value: '418302', error: 'That code has expired. Request a new one.' } },
    ],
  },
  {
    // A form as one column: a form-level message, the fields, the actions.
    id: 'form-stack', name: 'FormStack', kind: 'component', section: 'components', group: 'fields', component: FormStack,
    examples: [
      { label: 'Sign in', props: { label: 'Sign in' },
        snippets: {
          children: [
            { component: TextField, props: { label: 'Email', type: 'email', name: 'email', autocomplete: 'email', required: true, value: '' } },
            { component: PasswordField, props: { label: 'Password', name: 'password', autocomplete: 'current-password', required: true, value: '' } },
          ],
          actions: [{ component: Button, props: { variant: 'primary', type: 'submit', children: buttonLabel('Sign in') } }],
        } },
      { label: 'Rejected', props: { label: 'Sign in' },
        snippets: {
          message: [{ component: OutcomeBanner, props: { tone: 'error', title: 'Could not sign in', detail: 'Incorrect email or password.' } }],
          children: [
            { component: TextField, props: { label: 'Email', type: 'email', name: 'email', autocomplete: 'email', required: true, value: '' } },
            { component: PasswordField, props: { label: 'Password', name: 'password', autocomplete: 'current-password', required: true, value: '' } },
          ],
          actions: [{ component: Button, props: { variant: 'primary', type: 'submit', children: buttonLabel('Sign in') } }],
        } },
    ],
  },
  {
    id: 'speech-controls', name: 'SpeechControls', kind: 'component', section: 'components', group: 'fields', component: SpeechControls,
    examples: [
      { label: 'Defaults', props: { temperature: 0.9, topK: 50, topP: 1, repetitionPenalty: 1.05 } },
      { label: 'At the limits', props: { temperature: 2, topK: 1, topP: 0, repetitionPenalty: 2 } },
    ],
  },
  {
    id: 'speaker-picker', name: 'SpeakerPicker', kind: 'component', section: 'components', group: 'fields', component: SpeakerPicker,
    examples: [
      { label: 'Selected', props: { speakers: presetSpeakers, selected: 'aiden' } },
      { label: 'None', props: { speakers: presetSpeakers, selected: '' } },
      // ILLUSTRATIVE STATE — D62. A host holding the picker while a choice is
      // written (#264). Only `disabled` / `pendingId` are set; the speakers are
      // the same list as above.
      { label: 'Disabled', props: { speakers: presetSpeakers, selected: 'aiden', disabled: true } },
      { label: 'Choice in flight', props: { speakers: presetSpeakers, selected: 'aiden', pendingId: 'serena' } },
    ],
  },
  {
    // D88. The codes khaosd 0.61.0 lists for voice design.
    id: 'language-picker', name: 'LanguagePicker', kind: 'component', section: 'components', group: 'fields', component: LanguagePicker,
    examples: [
      { label: 'Detect', props: { languages: ['auto', 'en', 'de', 'es', 'fr', 'it', 'ja', 'ko', 'pt', 'ru', 'zh'], value: 'auto' } },
      { label: 'Chosen', props: { languages: ['auto', 'en', 'de', 'ja'], value: 'ja' } },
    ],
  },
  {
    // The composition timeline (khaos.machine.x M4).
    //
    // Real BROKEN IN 4 PLACES composition — 54 segments, the same project as the
    // rest of src/data, so the timeline and the scene list finally describe one
    // screenplay.
    //
    // It briefly was NOT. Earlier on 2026-08-16 every project on the daemon
    // returned `{"segments":[]}`, so this file held a capture of "Heart of an
    // Indie" instead, and the fixture said so. fetch-kspd.sh writes this file
    // only when the daemon returns segments — which is what let it upgrade to
    // the real thing on the next run rather than being blanked on the first one.
    id: 'story-player', name: 'StoryPlayer', kind: 'screen', section: 'screens', group: 'storyPlayer', component: StoryPlayer,
    // Khaos Engine's composition (engine-v0/composition-items.json) with its list row's durationMs,
    // its characters and the Scene items' words. The capture is untimed, so it shows the
    // nothing-to-play line (P4); the timed example waits for a timed capture. The scene-read
    // examples are hidden: their subject is a khaosd recording (frame §2c).
    examples: [
      { label: 'Captured composition (untimed)', props: { segments: engineComposition?.segments ?? [], characters: engineComposition?.characters ?? null, sceneEvents: engineSceneEvents, durationMs: engineCompositionRow?.durationMs ?? null, currentTime: 0, playing: false, scale: 10 } },
      // #110, D-11: nothing to play draws no playback controls; the host's pane toggles stay.
      // The toggles are the Toolbar fixture's panes, one at the row's start, as a host passes them.
      { label: 'Untimed, with pane toggles (illustrative toggles)', props: { segments: engineComposition?.segments ?? [], characters: engineComposition?.characters ?? null, sceneEvents: engineSceneEvents, durationMs: engineCompositionRow?.durationMs ?? null, currentTime: 0, playing: false, scale: 10, panes: [{ ...toolbarPanes[0], at: 'start' }, toolbarPanes[1]] } },
      // D-11 as amended: the unreadable line takes the nothing-to-play line's inset.
      { label: 'A scene that could not be read (illustrative)', props: { segments: unreadableSegments, characters: engineComposition?.characters ?? null, sceneEvents: engineSceneEvents, currentTime: 0, playing: false, scale: 10 } },
      { label: 'Empty', props: { segments: [], currentTime: 0, playing: false, scale: 10 } },
    ],
  },
  {
    id: 'story-playback', name: 'StoryPlayback', kind: 'screen', section: 'screens', group: 'storyPlayer', component: StoryPlayback,
    examples: [
      // The five khaosd snapshot examples are hidden (frame §2c, §6): their subject is a
      // recording, on a playback snapshot Khaos Engine does not serve.
      { label: 'Could not open (illustrative message)', props: { state: { kind: 'failed', message: 'Some scenes have no resolved playback time yet. Text preview is still available.' }, onPreviewText: () => {} } },
      { label: 'Opening', props: { state: { kind: 'loading' } } },
      { label: 'Empty', props: { state: { kind: 'loaded' }, segments: [] } },
    ],
  },
  {
    id: 'player', name: 'Player', kind: 'screen', section: 'screens', group: 'storyPlayer', component: Player,
    examples: [
      { label: 'The opening scene (captured)', props: { ...playerProps } },
      { label: 'Another scene inspected while the opening plays', props: { ...playerProps, selectedSceneIndex: 1, inspected: playerTimeline.segments[1] ?? null, sceneText: { kind: 'loading' } } },
      { label: 'Between beats', props: { ...playerProps, focus: null, activeCharacterName: '' } },
      { label: 'Nothing selected (captured)', props: { ...playerProps, inspected: null, selectedSceneIndex: -1, selectedElementId: '' } },
      { label: 'A beat chosen on the timeline (captured)', props: { ...playerProps, inspected: null, selectedSceneIndex: -1, selectedElementId: playerTimeline.segments[2]?.events[0]?.elementId ?? '', sceneText: { kind: 'idle' } } },
      { label: 'No composition yet', props: { state: { kind: 'uncomposed' } } },
      { label: 'Could not read (illustrative message)', props: { state: { kind: 'failed', message: 'khaosd is not running.' } } },
      { label: 'Loading', props: { state: { kind: 'loading' } } },
      { label: 'Empty', props: { state: { kind: 'loaded' }, segments: [], timeline: buildTimeline([]) } },
    ],
  },
  {
    id: 'composer', name: 'Composer', kind: 'component', section: 'screens', group: 'storyPlayer', component: Composer,
    // Each part draws a kit component whose own fixture shows its states; these show the parts,
    // with the shot data those fixtures use.
    examples: [
      { label: 'Stage: the previs (kit v0.8.0 build)', props: { part: 'stage', view: 'previs', previs: { ...shotPrevisScene, shot: previsShot } } },
      { label: 'Stage: the chosen frame', props: { part: 'stage', view: 'rendered', stage: { key: 'shot-1:frame-1', shot: evictionShot(evictionFrames, 'frame-1'), imageUrl: madisonFigure, review: 'Chosen frame', event: { label: 'Action', text: evictionAction?.text ?? '' } } } },
      { label: 'Planning', props: { part: 'planning', planner: { beatCount: evictionEvents.length, plan: evictionPlan, sceneLabel: evictionTitle } } },
      { label: 'Scene, with timing review', props: { part: 'scene', timing: { repair: null }, planner: { inspector: true, beatCount: evictionEvents.length, sceneLabel: evictionTitle } } },
      { label: 'Tools: a shot with frames', props: { part: 'tools', timing: { repair: null }, moderation: { value: 'auto', onchange: () => {} }, inspector: { shot: evictionShot(evictionFrames, 'frame-1'), previewId: 'frame-2', sceneLabel: evictionTitle, generationReady: true } } },
      { label: 'Tools: generating', props: { part: 'tools', moderation: { value: 'low', disabled: true }, phase: 'Generating frame 1 of 2…', inspector: { shot: evictionShot(evictionFrames.slice(0, 1), 'frame-1'), sceneLabel: evictionTitle, generationReady: true, consent: true, busy: true, generating: true } } },
      { label: 'Empty', props: { part: 'stage', stage: null } },
    ],
  },
  {
    // Ark UI's Switch — the first control in the kit that turns a setting on or
    // off. Adopted, so it sits on the adopted shelf with Menu and
    // SegmentedControl rather than among the authored atoms.
    id: 'toggle', name: 'Toggle', kind: 'component', section: 'foundation', group: 'adopted', component: Toggle,
    examples: [
      { label: 'On, with a hint', props: { label: 'Restore last project', hint: 'Reopens the project you were last in.', checked: true } },
      { label: 'Off', props: { label: 'Start khaosd at login', checked: false } },
      // khaos-app's first Settings slice shows engine state it cannot yet change,
      // so live and disabled toggles appear on the same screen (#18).
      { label: 'Disabled', props: { label: 'Route analysis through Ollama', hint: 'Engine settings are read-only until that path is opened.', checked: true, disabled: true } },
    ],
  },
  {
    id: 'story-atlas', name: 'StoryAtlas', kind: 'screen', section: 'screens', group: 'storyAtlas', component: StoryAtlas,
    // The canvas positions itself inside the atlas and has no size of its own, so it is shown here,
    // drawing the captured graph, rather than alone in an empty frame.
    plays: ['StoryAtlasCanvas'],
    examples: [
      { label: 'Everything (captured)', props: { ...atlasProps } },
      { label: 'Characters (captured)', props: { ...atlasProps, lens: 'character' } },
      { label: 'Madison selected (captured)', props: { ...atlasProps, selectedRecordId: atlasMadisonId, portraitUrls: { [atlasMadisonId]: madisonFigure } } },
      { label: 'Renderer diagnostics', props: { ...atlasProps, diagnostics: true } },
      { label: 'Activity open (illustrative job)', props: { ...atlasProps, activityOpen: true, jobs: [{ id: 'job_1', type: 'scene analysis', status: 'running', progress: { completed: 12, total: 57 } }], activity: { kind: 'missing' } } },
      { label: 'Activity paged (illustrative rows)', props: { ...atlasProps, activityOpen: true, activity: { kind: 'loaded' }, events: logEvents(illustrativeActivity.slice(0, 1), (at) => at.slice(11, 16)), activityFeed: { hasMore: true, storyTotal: 3 }, onActivityQuery: () => {}, onActivityLoadOlder: () => {} } },
      { label: 'Reading', props: { atlas: null, refreshing: true } },
      { label: 'Could not read (illustrative message)', props: { atlas: null, error: 'The story could not be read.', onRetry: () => {} } },
      { label: 'Empty', props: { atlas: null } },
    ],
  },
  {
    id: 'story-atlas-toolbar', name: 'StoryAtlasToolbar', kind: 'component', section: 'screens', group: 'storyAtlas', component: StoryAtlasToolbar,
    emptyNotApplicable: 'A toolbar always offers its lenses. With no graph it is disabled, which the Unavailable example shows.',
    examples: [
      { label: 'Everything', props: { lens: 'all' } },
      { label: 'With Recenter', props: { lens: 'all', onRecenter: () => {} } },
      { label: 'Scenes', props: { lens: 'scene' } },
      { label: 'Unavailable', props: { disabled: true } },
    ],
  },
  {
    id: 'story-atlas-relationship', name: 'StoryAtlasRelationship', kind: 'component', section: 'screens', group: 'storyAtlas', component: StoryAtlasRelationship,
    examples: [
      { label: 'Shared scenes', props: {
        source: { id: storyGraphData.edges[0].a, label: storyGraphData.edges[0].a_name, kind: 'character' },
        target: { id: storyGraphData.edges[0].b, label: storyGraphData.edges[0].b_name, kind: 'character' },
        label: 'Shared scenes', evidence: String(storyGraphData.edges[0].weight) + ' shared scenes',
      } },
      { label: 'Empty', props: {} },
    ],
  },
  {
    id: 'measure-table', name: 'MeasureTable',
    kind: 'component', section: 'components', group: 'charts', component: MeasureTable,
    examples: [
      // Straight off the live capture. Three measures whose ranges differ by two
      // orders of magnitude — words run to 4024, scenes to 29 — which is the
      // case that makes one shared scale unreadable and per-column
      // normalisation the point rather than a detail.
      { label: 'Populated', props: {
        rows: characters.map((c) => ({ label: c.name, ...c })),
        measures: MEASURE_COLUMNS,
        caption: 'Characters by dialogue, words and scenes',
      } },
      // One row carried, the rest as context — what a workspace overview wants
      // when something is selected beside it.
      { label: 'Emphasis', props: {
        rows: characters.map((c) => ({ label: c.name, ...c })),
        measures: MEASURE_COLUMNS,
        selectedKey: 'Desmond',
        caption: 'Desmond against the rest of the cast',
      } },
      // Host-owned sort, the same controlled/uncontrolled split #171 gave the
      // workspaces: a host that must fetch or paginate needs the order before
      // the table renders it.
      { label: 'Sorted by the host', props: {
        rows: characters.map((c) => ({ label: c.name, ...c })),
        measures: MEASURE_COLUMNS,
        sortKey: 'word_count', sortDir: 'desc',
        caption: 'Sorted by word count, owned by the caller',
      } },
      // An absent measure renders as an em dash, never as a zero. A character
      // nobody counted is not a character who said nothing. Illustrative under
      // D62: real names and real shapes, one field withheld.
      { label: 'A measure not taken', props: {
        rows: [
          { label: 'Desmond', dialogue_lines: 297, word_count: 4024, scene_count: 29 },
          { label: 'Jetta', dialogue_lines: 241, scene_count: 22 },
          { label: 'Nacho', dialogue_lines: 10, word_count: 112, scene_count: 2 },
        ],
        measures: MEASURE_COLUMNS,
        caption: 'Jetta has no word count',
      } },
      { label: 'Empty', props: { rows: [], measures: MEASURE_COLUMNS } },
    ],
  },
  {
    // A per-day series for one measure (K2, Khaos Cloud's admin usage view).
    // Spend and calls are two charts over the same days, because two measures
    // of different scale never share an axis. No khaosd data feeds it, so the
    // series is ILLUSTRATIVE STATE (D62) in the admin's `days` shape.
    id: 'time-chart', name: 'TimeChart', kind: 'component', section: 'components', group: 'charts', component: TimeChart,
    examples: [
      { label: 'Calls per day', props: { points: TIME_CALLS, label: 'Calls per day', caption: 'Model calls, UTC days' } },
      { label: 'Spend, with a floor', props: { points: TIME_SPEND, label: 'Spend per day', caption: 'Nov 8 is a lower bound', format: (v) => '$' + v.toFixed(2), tone: 'warning' } },
      { label: 'A day not measured', props: { points: TIME_CALLS.map((p, i) => (i === 5 ? { ...p, value: null } : p)), label: 'Calls per day', caption: 'Nov 6 has no record' } },
      { label: 'Empty', props: { points: [], label: 'Calls per day', emptyLabel: 'No calls in this range.' } },
    ],
  },
  {
    // A ranked categorical bar chart (#28). Hand-rolled after prototyping the
    // same chart on LayerCake: 70 lines / 15,133 B against 79 lines / 32,599 B
    // and nine transitive d3 packages, because LayerCake is headless and you
    // still draw every rectangle. The comparison is on the issue.
    //
    // Every example counts real committed data. khaos-app confirmed these three
    // cases are the whole bar-chart need; the pacing series they raised
    // afterwards is a different animal and is still open.
    id: 'bar-chart', name: 'BarChart', kind: 'component', section: 'components', group: 'charts', component: BarChart,
    examples: [
      { label: 'Time of day', props: { data: timeOfDay, caption: 'Scenes by time of day' } },
      { label: 'Scene type', props: { data: sceneType, caption: 'Scenes by type' } },
      { label: 'Occupants', props: { data: occupants, caption: 'Scenes per character' } },
      // No axis, no zero bars — a zeroed chart reads as a measurement of nothing
      // rather than an absence of measurement.
      { label: 'Empty', props: { data: [], emptyLabel: 'This project has not been analysed yet.' } },
    ],
  },
  {
    // The on-device engines. `servicesData` is a live capture of
    // `GET /api/services` — real names and descriptions, which only exist because
    // khaos-manager#147 shipped today. Before that every client rendered raw ids.
    //
    // Read-only is the default example because that is where khaos-app sits: the
    // controls are present and disabled, since a missing control reads as "the
    // product cannot do this" and only "not for you right now" is true.
    id: 'service-status-list', name: 'ServiceStatusList', kind: 'component', section: 'components', group: 'lists', component: ServiceStatusList,
    examples: [
      { label: 'Read-only', props: { services: servicesData } },
      { label: 'Operable', props: { services: servicesData, onStart: () => {}, onStop: () => {} } },
      // THE ROWS BELOW ARE ILLUSTRATIVE, NOT CAPTURED — a declared exception to
      // the real-data rule, scoped to these state-matrix rows and to nothing
      // else. They exist to render states the machine is not in. `orpheus` and
      // `whisper` were already such rows, added for #49; `piper` and the state
      // spread extend them for #43 gap 3 and #51. Five rows, five states, one
      // rendering each. `services.json` is the live capture (three engines,
      // all `stopped`, none errored) and is untouched.
      //
      // The failure sentences are INSTANTIATED FROM THE DAEMON'S OWN format
      // string (khaos-manager lifecycle.go:152), not invented prose: real
      // wording, real shape, no capture claimed.
      { label: 'Every state', props: {
        services: [
          { ...servicesData[0], state: 'running' },
          { ...servicesData[1], state: 'starting' },
          // `stopping` is the state that had no name (#51): folded to
          // `running` it claims an engine is up while it is shutting down.
          { ...servicesData[2], state: 'stopping' },
          { id: 'whisper', name: 'Whisper', description: 'Not installed on this machine', state: 'stopped', port: 8400, provisioned: false },
          // Provisioned and stopped — the plain state, and the one the matrix
          // lost when `stopping` took the third real engine's slot. It reads
          // differently from `whisper` directly above it: same `state`, but
          // `provisioned: true`, so this row offers Start where that one needs
          // setup. Both are `stopped`; only one of them is usable.
          { id: 'piper', name: 'Piper', description: 'Installed, not running', state: 'stopped', port: 8600, provisioned: true },
          {
            id: 'orpheus', name: 'Orpheus TTS', description: 'Failed its last health check',
            state: 'error', port: 8500, provisioned: true,
            reason: 'orpheus did not become healthy on port 8500 within 1m30s — the process likely crashed on launch; see /Users/k/.khaos/logs/orpheus.log',
            log_path: '/Users/k/.khaos/logs/orpheus.log',
          },
        ],
        onStart: () => {}, onStop: () => {}, onSetup: () => {},
      } },
      // #43 gap 3, the three shapes the detail block has to hold: the daemon's
      // own sentence, which already ends in the log path (so the labelled log
      // line is suppressed rather than printing one path twice); a reason that
      // does not mention the path (both lines render); and a log path with no
      // reason at all, which is reachable because `Reason` is set only when the
      // service-map lookup succeeds while `LogPath` is unconditional.
      { label: 'Errored', props: {
        services: [
          {
            id: 'orpheus', name: 'Orpheus TTS', description: 'Failed its last health check',
            state: 'error', port: 8500, provisioned: true,
            reason: 'orpheus did not become healthy on port 8500 within 1m30s — the process likely crashed on launch; see /Users/k/.khaos/logs/orpheus.log',
            log_path: '/Users/k/.khaos/logs/orpheus.log',
          },
          {
            ...servicesData[1], state: 'error',
            reason: 'magenta-rt requires Apple silicon; this host reports x86_64',
            log_path: '/Users/k/.khaos/logs/magenta-rt.log',
          },
          { ...servicesData[0], state: 'error', log_path: '/Users/k/.khaos/logs/kittentts.log' },
        ],
        onStart: () => {}, onStop: () => {}, onSetup: () => {},
      } },
      // #49: the two states a consumer could not express. `Whisper` is
      // unprovisioned, so Setup is primary and Start sits disabled behind it;
      // `kittentts` is mid-flight, so its row is inert and names the verb.
      { label: 'Needs setup', props: {
        services: [
          { id: 'whisper', name: 'Whisper', description: 'Not installed on this machine', state: 'stopped', provisioned: false },
          { ...servicesData[0], state: 'stopped' },
        ],
        onStart: () => {}, onStop: () => {}, onSetup: () => {},
      } },
      { label: 'Action in flight', props: {
        services: [
          { ...servicesData[0], state: 'stopped' },
          { id: 'whisper', name: 'Whisper', description: 'Not installed on this machine', state: 'stopped', provisioned: false },
        ],
        pendingId: servicesData[0]?.id,
        onStart: () => {}, onStop: () => {}, onSetup: () => {},
      } },
      { label: 'Empty', props: { services: [] } },
    ],
  },
  {
    // Ark UI's Dialog. On the adopted shelf with Menu, SegmentedControl and
    // Toggle — the focus trap, Escape, focus restore and ARIA wiring are all
    // the primitive's.
    //
    // Every example names its target. The two projects on the daemon that share
    // the title "TURTLE ISLAND'S TOP CLASS CLOWN" are why that is a requirement
    // and not a nicety: "Delete this project?" would be genuinely ambiguous
    // between them, not merely vague.
    id: 'confirm-dialog', name: 'ConfirmDialog', kind: 'component', section: 'foundation', group: 'adopted', component: ConfirmDialog,
    examples: [
      { label: 'Destructive', props: { open: true, action: 'Delete', target: 'BROKEN IN 4 PLACES', description: 'The .kspd file is removed from disk. This cannot be undone.' } },
      { label: 'Long target', props: { open: true, action: 'Delete', target: 'Heart of an Indie: Ignited by Story Intelligence' } },
      { label: 'Non-destructive', props: { open: true, action: 'Publish', target: 'Breaking Even', tone: 'default' } },
      { label: 'Closed', props: { open: false, target: 'BROKEN IN 4 PLACES' } },
    ],
  },
  {
    // The outcome of a mutation. The failure examples carry REAL khaosd error
    // envelope messages — `projectPath query param required` is what the daemon
    // actually returns — because the component exists to show the engine's own
    // words, and a fixture with an invented error would be demonstrating the
    // opposite of the point.
    id: 'outcome-banner', name: 'OutcomeBanner', kind: 'component', section: 'components', group: 'feedback', component: OutcomeBanner,
    examples: [
      { label: 'Success', props: { tone: 'success', title: 'Project deleted' } },
      { label: 'Failure', props: { tone: 'error', title: 'Could not delete project', detail: 'projectPath query param required' } },
      { label: 'Info: a calm notice (illustrative)', props: { tone: 'info', title: 'Voices are AI-generated' } },
      { label: 'Long engine message', props: { tone: 'error', title: 'Could not open project', detail: 'failed to open project at /Users/k/khaos/projects/broken in 4 places.kspd: the .kspd directory exists but contains no info.json, so it cannot be read as a project' } },
      { label: 'Not dismissible', props: { tone: 'error', title: 'Engine unreachable', detail: 'connection refused', dismissible: false } },
      // KP11 (#194): the host's next step as its own kit Button, under the engine's message.
      { label: 'With an action', props: { tone: 'error', title: 'Could not delete project', detail: 'projectPath query param required' }, snippets: { actions: [{ component: Button, props: { variant: 'secondary', children: buttonLabel('Try again') } }] } },
    ],
  },
  {
    // Held open (duration 0) so the catalog can show them; a host's toasts dismiss themselves.
    id: 'toasts', name: 'Toasts', kind: 'component', section: 'components', group: 'feedback', component: Toasts,
    examples: [
      { label: 'A success and a failure', props: { duration: 0, toasts: [{ id: 't1', tone: 'success', title: 'Project saved' }, { id: 't2', tone: 'error', title: 'Could not save project', detail: 'repository is read-only' }] } },
      { label: 'One success', props: { duration: 0, toasts: [{ id: 't1', tone: 'success', title: 'Screenplay imported' }] } },
    ],
  },
  {
    // The store row (D77), for khaos-app's Setup surface. ILLUSTRATIVE, NOT CAPTURED
    // (D62): every row is in the shape a host projects an engine payload onto, reusing
    // the names the `requirement-list` entry above already carries. No row is a claim
    // about any machine.
    //
    // Inert in the catalog: no `onInstall` is passed, so every capsule is disabled,
    // which is also the state a consumer is in before its engine serves an install
    // route. The right edge is still filled on every row, which is the point.
    id: 'install-list', name: 'InstallList', kind: 'component', section: 'components', group: 'lists', component: InstallList,
    examples: [
      { label: 'Every state', props: { label: 'System tools', installable: ['wget', 'brew', 'ffmpeg'], items: [
        { id: 'git', name: 'git', tagline: 'Project version control', state: 'installed', required: true, caption: '2.55.0' },
        { id: 'wget', name: 'wget', tagline: 'Asset download fallback', state: 'available' },
        { id: 'brew', name: 'brew', tagline: 'Package manager', state: 'update', required: true, caption: '6.0.18' },
        { id: 'pdftotext', name: 'pdftotext', tagline: 'PDF screenplay import', state: 'unknown' },
        { id: 'khaos-tools', name: 'khaos-tools', tagline: 'Analysis engine', state: 'available', required: true, caption: 'Installed with Khaos Machine' },
        { id: 'ffmpeg', name: 'ffmpeg', tagline: 'Audio export', state: 'available', failure: 'Error: ffmpeg: no bottle available!' },
      ] } },
      { label: 'One installing', props: { label: 'System tools', installable: ['wget', 'ffmpeg'], items: [
        { id: 'wget', name: 'wget', tagline: 'Asset download fallback', state: 'available', installing: true },
        { id: 'ffmpeg', name: 'ffmpeg', tagline: 'Audio export', state: 'available' },
      ] } },
      // Nothing reported is NOT nothing to install, and the copy has to say so.
      { label: 'Nothing reported', props: { items: [] } },
    ],
  },
  {
    id: 'scene-read-status', name: 'SceneReadStatus', kind: 'component', section: 'components', group: 'feedback', component: SceneReadStatus,
    examples: [
      { label: 'No captured workflow', props: {} },
      { label: 'Reading', props: { workflow: sceneWorkflow('running', { total: 12, reused: 2, completed: 5, remaining: 5 }, { allowed: false, reason: 'This workflow cannot resume in its current state.' }) } },
      { label: 'Stopped part way, can resume', props: { workflow: sceneWorkflow('partial', { total: 12, reused: 2, completed: 7, remaining: 3 }, { allowed: true }) } },
      { label: 'Resuming', props: { workflow: sceneWorkflow('partial', { total: 12, reused: 2, completed: 7, remaining: 3 }, { allowed: true }), resuming: true } },
      { label: 'Completed', props: { workflow: sceneWorkflow('completed', { total: 12, reused: 2, completed: 10, remaining: 0 }, { allowed: false, reason: 'This workflow cannot resume in its current state.' }) } },
      { label: 'Retired', props: { workflow: sceneWorkflow('retired', { total: 12, reused: 2, completed: 4, remaining: 6 }, { allowed: false, reason: 'This workflow has been retired.' }) } },
    ],
  },
  {
    // One dialogue line's takes, for khaos-app#185's DialogueInspector. A pure
    // view: the app passes the engine's answer in and receives intent back.
    // The nine states are the plan's (khaos.machine docs/plans/2026-09-28-
    // dialogue-takes.md, U1). The take data is illustrative — see
    // `illustrativeTakes` above for what is real and what is not.
    id: 'take-list', name: 'TakeList', kind: 'component', section: 'components', group: 'lists', component: TakeList,
    examples: [
      { label: 'Empty', props: { takes: [], ...takeHandlers } },
      { label: 'One take', props: { takes: takesAfter(1), ...takeHandlers } },
      // Take 3 chosen: a choice is not the newest take by default.
      { label: 'Many takes', props: { takes: takesAfter(6), chosenId: takesAfter(6)[3].id, ...takeHandlers } },
      { label: 'Generating', props: { takes: takesAfter(2), generating: true, ...takeHandlers } },
      { label: 'Uncast', props: { takes: takesAfter(2), disabledReason: uncastReason, ...takeHandlers } },
      // Every v2 package shows this: every take route answers 409
      // PACKAGE_NOT_TRANSACTIONAL (the plan's red-team High 4), the listing
      // included, so there are never takes beside the reason.
      { label: "Package can't hold takes", props: { takes: [], disabledReason: noTakesReason, ...takeHandlers } },
      // P1-U4: Take 2's peaks failed. Its player stays and plays; the row offers no Try again.
      { label: 'Peaks failed on a row', props: { takes: takesAfter(3).map((t, i) => (i === 1 ? { ...t, peaksError: peaksFailure } : t)), ...takeHandlers, onRetry: () => {} } },
      { label: 'Engine error on a row', props: { takes: takesAfter(3).map((t, i) => (i === 1 ? { ...t, src: '', error: takeConflict } : t)), chosenId: takesAfter(3)[2].id, ...takeHandlers } },
      { label: 'Chosen', props: { takes: takesAfter(3), chosenId: takesAfter(3)[1].id, ...takeHandlers } },
      { label: 'Takes, none chosen', props: { takes: takesAfter(3), ...takeHandlers } },
      // #273: the host is saving Take 2's audio; that row's Download is busy until it clears.
      { label: 'Downloading', props: { takes: takesAfter(3), downloadingId: takesAfter(3)[1].id, ...takeHandlers } },
    ],
  },
  {
    // A line's takes for Perform (#189): composed from PlayToggle on the window's one
    // playback owner, with a roving item per take (↑↓ move, Space plays, Return
    // chooses). Controlled: Chosen moves only when the host answers. The examples
    // have no owner, so nothing plays here; the shared-owner proof is the Perform
    // diagnostic host ('perform-takes').
    id: 'take-stack', name: 'TakeStack', kind: 'component', section: 'components', group: 'lists', component: TakeStack,
    examples: [
      { label: 'Takes, one chosen', props: { takes: stackTakes, chosenId: stackTakes[2].id, caption: stackCaption, ...stackHandlers, ondelete: () => {} } },
      { label: 'Stale, with and without a reason', props: { takes: stackTakes.map((t, i) => (i === 0 ? { ...t, stale: true, staleReason: 'The line changed after this take.' } : i === 1 ? { ...t, stale: true } : t)), chosenId: stackTakes[0].id, caption: stackCaption, ...stackHandlers } },
      { label: 'Choosing (pending)', props: { takes: stackTakes.map((t, i) => (i === 1 ? { ...t, pending: true } : t)), chosenId: stackTakes[2].id, caption: stackCaption, ...stackHandlers } },
      { label: 'Choosing blocked, with the host’s reason', props: { takes: stackTakes.map((t) => ({ ...t, chooseReason: 'Read the takes before choosing.' })), chosenId: stackTakes[2].id, caption: stackCaption, ...stackHandlers } },
      { label: 'Failed and uncertain, with host actions', props: { takes: stackTakes.map((t, i) => (i === 0 ? { ...t, playable: false, durationMs: null, unavailableReason: "This take didn't finish.", problem: { kind: 'failed', text: "This take didn't finish.", actions: [{ id: 'retry', label: 'Try again', accessibleName: `Try ${t.name} again` }] } } : i === 1 ? { ...t, problem: { kind: 'uncertain', text: "We can't confirm this take was saved.", actions: [{ id: 'check', label: 'Check again' }] } } : t)), caption: stackCaption, ...stackHandlers, onaction: () => {}, ondelete: () => {} } },
      { label: 'Unknown length, no audio', props: { takes: [{ ...stackTakes[0], durationMs: null, playable: false }], caption: stackCaption, ...stackHandlers } },
      { label: 'Auditions, play in turn (KR2)', props: { takes: auditionTakes, caption: 'Auditions are AI-generated.', playInTurn: { label: 'Play in turn', gapMs: 500 }, onplay: () => {}, onstop: () => {}, onfocustake: () => {}, onaction: () => {}, onplayinturn: () => {}, onstopinturn: () => {} } },
      { label: 'Long name and voice', props: { takes: [{ ...stackTakes[0], name: buttonStressSpaced, accessibleName: `${buttonStressSpaced}, AI-generated`, voice: stackStressVoice }], caption: stackCaption, ...stackHandlers } },
      { label: 'No takes', props: { takes: [], caption: stackCaption } },
      { label: 'Reading', props: { status: 'reading', caption: stackCaption } },
      { label: 'Error', props: { status: 'error', message: "Couldn't read this line's takes. Try again in a moment." } },
    ],
  },
  {
    // The Perform diagnostic host (#189): TakeStack on one real playback owner, as
    // Alpine's Takes pane hosts it. ILLUSTRATIVE (D62): the bundled samples stand in
    // for takes and the choose answer is local; no Engine adapter. Space plays through
    // the owner, Return chooses, and Chosen moves when the local answer arrives.
    id: 'perform-takes', name: 'Perform takes', kind: 'screen', section: 'screens', group: 'audio', component: PerformTakesFixture,
    examples: [
      { label: 'Local host — bundled samples and a local answer, not Engine', props: { takes: performTakes, chosenId: performTakes[2].id, caption: stackCaption } },
      { label: 'Choosing blocked', props: { takes: performTakes, chosenId: performTakes[2].id, caption: stackCaption, chooseReason: 'Read the takes before choosing.' } },
      { label: 'Empty', props: { takes: [], caption: stackCaption } },
    ],
  },
  {
    // The acquisition script. There is no Run button and there is not meant to
    // be one: the operator reads it and runs it in a shell they control.
    //
    // The 'Trojan Source' example is the reason this component is not a <pre>.
    // It carries U+202E (RIGHT-TO-LEFT OVERRIDE), which reorders the rendering
    // without changing the bytes — the pane shows it as a code point and
    // refuses the copy, because a script we cannot render truthfully is not one
    // to hand to a shell.
    id: 'install-script', name: 'InstallScript', kind: 'component', section: 'components', group: 'feedback', component: InstallScript,
    examples: [
      { label: 'Homebrew', props: { manager: 'Homebrew', script: 'brew install wget jq\nbrew upgrade ollama', onCopy: () => {} } },
      { label: 'apt', props: { manager: 'apt', script: 'sudo apt-get update\nsudo apt-get install -y wget jq poppler-utils', onCopy: () => {} } },
      // No `onCopy`: the control is present and inert, not absent.
      { label: 'Copy not wired', props: { manager: 'Homebrew', script: 'brew install wget jq' } },
      { label: 'Trojan Source', props: { manager: 'Homebrew', script: 'brew install jq ‮# gnitset ylno', onCopy: () => {} } },
      { label: 'Nothing to install', props: { script: '' } },
    ],
  },
  {
    // The surface for a long-running verb — khaosd's setup endpoint blocks for
    // up to five minutes while it streams a provision log and emits discrete
    // step events.
    //
    // WHICH SIDE OF THE REAL-DATA RULE EACH PROP IS ON, stated because the two
    // halves differ:
    //
    // `steps` IS REAL, read from `data/services.json` — the live capture of
    // GET /api/services carries genuine `setup_steps` on every entry, with real
    // interpreter paths and real venv locations.
    //
    // `lines` IS HAND-AUTHORED. No provisioning log is captured — `fetch-all.sh`
    // fetches none (it runs fetch-kspd.sh and fetch-voices.sh and nothing else)
    // and none exists in `src/data/`. Capturing one needs a daemon caught
    // mid-provision, which is not a state that can be requested. Same standing
    // as `InstallScript`'s `script` (fixtures.js:1541-1546), which is
    // hand-written for the same reason. The rule's distinction is between
    // fabricating a FACT ABOUT THE SYSTEM and supplying representative INPUT to
    // a renderer; a transcript passed in as a prop is the second.
    //
    // NO `failed` EXAMPLE FROM REAL DATA, and that is a gap rather than an
    // omission: `services.json` records only `passed`. Inventing a failure
    // reason khaosd never emitted would be exactly the fabrication the rule
    // forbids. The unrecognised-state example below exercises the neutral
    // branch, which is a RENDERING case and not a claim about the daemon.
    id: 'setup-progress', name: 'SetupProgress', kind: 'component', section: 'components', group: 'feedback', component: SetupProgress,
    examples: [
      { label: 'Provisioning', props: {
        title: 'Provisioning MLX Audio',
        note: 'This may take a few minutes. Do not close the app.',
        busy: true,
        steps: servicesData.find((s) => s.id === 'mlx-audio')?.setup_steps ?? [],
        lines: [
          'Using CPython 3.12.7 interpreter at: /opt/homebrew/bin/python3.12',
          'Creating virtual environment at: /Users/k/.khaos/mlx-audio/venv',
          'Resolved 41 packages in 812ms',
          'Downloading mlx-audio (18.4MiB)',
        ],
        onToggle: () => {},
      } },
      // Expanded — the proof. Collapsed the operator gets a calm screen.
      { label: 'Transcript open', props: {
        title: 'Provisioning MLX Audio',
        busy: true,
        steps: servicesData.find((s) => s.id === 'mlx-audio')?.setup_steps ?? [],
        lines: [
          'Using CPython 3.12.7 interpreter at: /opt/homebrew/bin/python3.12',
          'Creating virtual environment at: /Users/k/.khaos/mlx-audio/venv',
          'Resolved 41 packages in 812ms',
          'Downloading mlx-audio (18.4MiB)',
          'Downloading numpy (5.2MiB)',
          'Installed 41 packages in 1.93s',
        ],
        open: true,
        onToggle: () => {},
      } },
      // The shortest real step list in the capture — kittentts has no
      // apple_silicon step, because it runs on CPU.
      { label: 'Fewer steps', props: {
        title: 'Provisioning KittenTTS',
        steps: servicesData.find((s) => s.id === 'kittentts')?.setup_steps ?? [],
        lines: ['Resolved 12 packages in 214ms'],
        onToggle: () => {},
      } },
      // A state this build has never heard of. StepState is open at the
      // producer, and an unrecognised member must render neutral — not a pass
      // and not a failure.
      { label: 'Unrecognised state', props: {
        title: 'Provisioning MLX Audio',
        steps: [
          { name: 'python', state: 'passed', detail: '3.12 (/opt/homebrew/bin/python3.12)' },
          { name: 'venv', state: 'passed', detail: '/Users/k/.khaos/mlx-audio/venv' },
          { name: 'packages', state: 'quarantined' },
          { name: 'weights' },
        ],
        onToggle: () => {},
      } },
      // Nothing emitted is NOT finished, and the copy has to say so.
      { label: 'Nothing emitted yet', props: {
        title: 'Provisioning MLX Audio',
        busy: true,
        steps: [],
        lines: [],
        open: true,
        onToggle: () => {},
      } },
      // No `onToggle`: the control is present and inert, not absent.
      { label: 'Disclosure not wired', props: {
        title: 'Provisioning MLX Audio',
        steps: servicesData.find((s) => s.id === 'magenta-rt')?.setup_steps ?? [],
        lines: ['Resolved 63 packages in 1.4s'],
      } },
      // Chrome dropped for a full-window mount. The TAKEOVER is the host's —
      // this component owns no viewport and starts no mode (D73).
      { label: 'Surface', props: {
        title: 'Provisioning Magenta RT',
        note: 'This may take a few minutes. Do not close the app.',
        busy: true,
        steps: servicesData.find((s) => s.id === 'magenta-rt')?.setup_steps ?? [],
        lines: ['Resolved 63 packages in 1.4s'],
        variant: 'surface',
        onToggle: () => {},
      } },
    ],
  },
  {
    // Dock (data-layer plan K1; audit §3.2, §4.1). A split-or-tab-group tree as data.
    // The inspector sits in a tab group with Activity, so the strip shows; every other
    // group holds one panel and draws none.
    id: 'dock', name: 'Dock', kind: 'component', section: 'components', group: 'shell', component: Dock,
    examples: [
      { label: 'Story preset', props: { layout: dockStory, panels: dockPanels, panel: dockPanel } },
      { label: 'Inspector collapsed', props: { layout: { ...dockStory, children: [dockStory.children[0], { ...dockStory.children[1], collapsed: true }] }, panels: dockPanels, panel: dockPanel } },
    ],
  },
  {
    // SourceList (data-layer plan K2; audit §4.1). The window's sidebar.
    id: 'source-list', name: 'SourceList', kind: 'component', section: 'components', group: 'shell', component: SourceList,
    examples: [
      { label: 'Story', props: { sections: sourceSections, active: 'characters', label: 'Story destinations' } },
      { label: 'Review active, no count', props: { sections: sourceSections, active: 'review', label: 'Story destinations' } },
    ],
  },
  {
    // WorkspaceSwitcher (data-layer plan K3; audit §3.2). Segmented at full width, a
    // pop-up button below `compactBelow`; the width is the room a toolbar gives it.
    id: 'workspace-switcher', name: 'WorkspaceSwitcher', kind: 'component', section: 'components', group: 'shell', component: WorkspaceSwitcher,
    examples: [
      { label: 'Full width', props: { modes: workspaceModes, value: 'story', width: 900 } },
      { label: 'Minimum width', props: { modes: workspaceModes, value: 'cast', width: 300 } },
    ],
  },
  {
    // Toolbar (data-layer plan K4; audit §1.4, §4.1). The window's one bar.
    id: 'toolbar', name: 'Toolbar', kind: 'component', section: 'components', group: 'shell', component: Toolbar,
    examples: [
      { label: 'Story at 1200', props: { title: 'BROKEN IN 4 PLACES', modes: workspaceModes, mode: 'story', commands: toolbarCommands, panes: toolbarPanes, filterLabel: 'Filter characters', width: 1200 } },
      { label: 'At 860, switcher as a pop-up', props: { title: 'BROKEN IN 4 PLACES', modes: workspaceModes, mode: 'cast', commands: toolbarCommands, panes: toolbarPanes, filterLabel: 'Filter characters', width: 860 } },
      { label: 'Phone row: picker and four lenses, no title', props: { phone: true, modes: phoneModes, mode: 'data', compactBelow: 560, filter: null }, snippets: { tools: [{ component: SegmentedControl, props: { label: 'Lens', value: 'character', items: [{ value: 'character', label: 'Characters' }, { value: 'scene', label: 'Scenes' }, { value: 'place', label: 'Places' }, { value: 'object', label: 'Objects' }] } }] } },
      { label: 'Phone row: picker and the Atlas lenses, no title', props: { phone: true, modes: phoneModes, mode: 'atlas', compactBelow: 560, filter: null }, snippets: { tools: [{ component: SegmentedControl, props: { label: 'Lens', value: 'all', items: [{ value: 'all', label: 'Everything' }, { value: 'character', label: 'Characters' }, { value: 'place', label: 'Places' }, { value: 'scene', label: 'Scenes' }] } }] } },
      { label: 'Phone row: picker and the screenplay actions', props: { phone: true, modes: phoneModes, mode: 'screenplay', compactBelow: 560, filter: null }, snippets: { tools: [{ component: ScreenplayActions, props: { dirty: 2, canUndo: true, iconOnly: true, part: 'edit', onscenes: () => {} } }] } },
    ],
  },
  {
    // CommandMenu: the commands a toolbar short of room holds, each named, never a bare icon
    // (operator, 2026-11-10: "i don't know what mic + play buttons are"; "Every toolbar, any
    // width"). Toolbar fills it with what does not fit; a phone's Shell with every command.
    id: 'command-menu', name: 'CommandMenu', kind: 'component', section: 'components', group: 'shell', component: CommandMenu,
    examples: [
      { label: 'Toolbar commands, one that cannot run (captured)', props: { commands: toolbarCommands } },
    ],
  },
  {
    id: 'voice-browser', name: 'VoiceBrowser', kind: 'component', section: 'components', group: 'lists', component: VoiceBrowser,
    examples: [
      { label: 'khaosd voices (not Engine V2)', props: { voices: voicesData } },
      // Cast legibility K6 (provisional): host-declared trait fields over captured voices, diagnostic traits.
      { label: 'Host trait fields, Gemini voices (diagnostic traits)', props: { voices: traitVoices, fields: traitFields, marks: { current: traitVoices[2]?.id, usedBy: { [traitVoices[0]?.id ?? '']: ['VINCENT'] } } } },
      // #228: a long Accent facet grouped by language, with host copy (placeholder accents, D62/D74).
      { label: 'Long accents, grouped (diagnostic traits)', props: { voices: accentVoices, fields: accentFields } },
      { label: 'Empty', props: { voices: [] } },
      { label: 'Reading', props: { status: { kind: 'loading' } } },
      // #250: hosted as a library (the Alpine Library): no Cast columns, so the marks passed here draw
      // nothing, and the host's own loading and empty copy (decision 2026-12-14, §2).
      { label: 'As a library, no Cast columns (diagnostic traits)', props: { voices: traitVoices, fields: traitFields, castColumns: false, marks: { current: traitVoices[2]?.id, usedBy: { [traitVoices[0]?.id ?? '']: ['VINCENT'] } }, loadingLabel: 'Reading your voices…', empty: 'Engine offers no voices.' } },
      { label: 'As a library, empty', props: { voices: [], castColumns: false, loadingLabel: 'Reading your voices…', empty: 'Engine offers no voices.' } },
    ],
  },
  {
    // DataTable (data-layer plan K5; audit §2 item 2, §4.1). Virtualised, one persistent
    // selection, sortable headers, grouping with counts.
    id: 'data-table', name: 'DataTable', kind: 'component', section: 'components', group: 'lists', component: DataTable,
    examples: [
      { label: 'B4P lines', props: { rows: dialoguesData, columns: dialogueColumns, rowKey: (d) => d.element_id, label: 'Lines', selected: dialoguesData[3]?.element_id ?? '', viewportHeight: 480 } },
      { label: 'Grouped by scene', props: { rows: dialoguesData, columns: dialogueColumns, rowKey: (d) => d.element_id, label: 'Lines by scene', groupBy: (d) => d.scene_slugline, viewportHeight: 480 } },
      // ILLUSTRATIVE (D62/D74): host current/selection identities over captured lines; no playback or write.
      { label: 'Current distinct from selection (illustrative)', props: { rows: dialoguesData, columns: dialogueColumns, rowKey: (d) => d.element_id, label: 'Current and selected lines', selected: dialoguesData[3]?.element_id ?? '', current: dialoguesData[6]?.element_id, viewportHeight: 480 } },
      { label: 'Current follows offscreen, wrapped and grouped (illustrative)', props: { rows: dialoguesData, columns: dialogueColumns, rowKey: (d) => d.element_id, label: 'Current line by scene', selected: dialoguesData[3]?.element_id ?? '', current: dialoguesData.at(-1)?.element_id, groupBy: (d) => d.scene_slugline, wrap: true, overscan: 0, viewportHeight: 480 } },
      // ILLUSTRATIVE (D62/D74): a host-held multi-selection over captured lines, grouped by scene (#192): the
      // selection's neutral fill, the focused row's mark and current's dashed inset, each independent. No write.
      { label: 'Multi-select by scene (illustrative)', props: { rows: dialoguesData, columns: dialogueColumns, rowKey: (d) => d.element_id, label: 'Lines to record', multiselect: true, selection: new Set(dialoguesData.slice(1, 5).map((d) => d.element_id)), focused: dialoguesData[4]?.element_id ?? '', current: dialoguesData[2]?.element_id, groupBy: (d) => d.scene_slugline, viewportHeight: 480 } },
      // ILLUSTRATIVE (D62/D74): captured lines, with a host-pending mark and an optional Scene column; no read or playback is performed.
      { label: 'Pending row, Space callback and optional Scene', props: { rows: dialoguesData, columns: dialogueColumns.map((c) => ({ ...c, ...(c.key === 'scene' ? { priority: 1 } : {}) })), rowKey: (d) => d.element_id, label: 'Lines with optional Scene', selected: dialoguesData[0]?.element_id ?? '', busy: (d) => d.element_id === dialoguesData[0]?.element_id, onspace: () => {}, viewportHeight: 480 } },
      { label: 'Empty', props: { rows: [], columns: dialogueColumns, label: 'Objects', empty: 'No objects in this story.', viewportHeight: 120 } },
      // Cast legibility K1 (provisional): captured lines, nothing cut. Character and Scene fit their
      // text (floored at the widest word over every line); Line fills, wrapping at word boundaries.
      // Cast legibility K2 (provisional), ILLUSTRATIVE (D62/D74): a glyph column over captured lines, its
      // header text visually hidden but still the column header's accessible name.
      { label: 'Glyph column with a hidden header label (illustrative)', props: { rows: dialoguesData, columns: [{ key: 'selected', label: 'Selected line', width: '24px', sortable: false, labelHidden: true, value: (d) => (d.element_id === dialoguesData[3]?.element_id ? '●' : '') }, ...dialogueColumns], rowKey: (d) => d.element_id, label: 'Lines with a glyph column', selected: dialoguesData[3]?.element_id ?? '', viewportHeight: 480 } },
      // Cast legibility K3 (provisional), ILLUSTRATIVE (D62/D74): the first captured line pinned under the
      // header, inside the body, where it scrolls with the rows and reads as one of them.
      { label: 'Pinned row under the header (illustrative)', props: { rows: dialoguesData.slice(1), pinned: dialoguesData.slice(0, 1), pinnedPlacement: 'body', columns: dialogueColumns, rowKey: (d) => d.element_id, label: 'Lines with a pinned first line', viewportHeight: 480 } },
      { label: 'No truncation, measured columns (captured)', props: { rows: dialoguesData, columns: [{ ...dialogueColumns[0], fit: 'content' }, { ...dialogueColumns[1], fit: 'fill' }, { ...dialogueColumns[2], fit: 'content', priority: 1 }], rowKey: (d) => d.element_id, label: 'Lines, never truncated', truncate: false, viewportHeight: 480 } },
    ],
  },
  {
    // PropertyRow (data-layer plan K6; audit §3.12). One line, never wrapping; the full
    // value is the tooltip and the accessible description.
    id: 'property-row', name: 'PropertyRow', kind: 'component', section: 'components', group: 'inspectors', component: PropertyRow,
    examples: [
      { label: 'Scene slugline', props: { label: 'Scene', value: scenesData[0]?.slugline ?? '' } },
      { label: 'With source', props: { label: 'Voice', value: voicesData[0]?.name ?? '', source: 'cast' } },
    ],
  },
  {
    // InspectorSection (data-layer plan K6; audit §3.12). Collapsible, with a count.
    id: 'inspector-section', name: 'InspectorSection', kind: 'component', section: 'components', group: 'inspectors', component: InspectorSection,
    examples: [
      { label: 'Open with count', props: { title: 'Aliases', count: 3, children: buttonLabel('Des · Desi · Mr. D') } },
      { label: 'Collapsed', props: { title: 'Provenance', collapsed: true, children: buttonLabel('Parsed from the screenplay') } },
    ],
  },
  {
    // RenderMark (data-layer plan K7; audit §3.13). Absent when the engine says nothing.
    id: 'render-mark', name: 'RenderMark', kind: 'component', section: 'components', group: 'labels', component: RenderMark,
    examples: [
      { label: 'Ready', props: { state: 'ready' } },
      { label: 'Stale, host wording', props: { state: 'stale', label: 'Script changed since this read' } },
      { label: 'Missing', props: { state: 'missing' } },
      { label: 'Compact', props: { state: 'ready', compact: true } },
      { label: 'No state (renders nothing)', props: {} },
    ],
  },
  {
    // TokenField (data-layer plan K8; audit §1.5). A character's aliases. Adding asks the
    // host; the token appears when the host passes it back.
    id: 'token-field', name: 'TokenField', kind: 'component', section: 'components', group: 'fields', component: TokenField,
    examples: [
      { label: 'Aliases', props: { tokens: ['Des', 'Mr. D'], label: 'Aliases', placeholder: 'Add an alias' } },
      { label: 'Read-only', props: { tokens: ['Des', 'Mr. D'], label: 'Aliases', readonly: true } },
      { label: 'Empty', props: { tokens: [], label: 'Aliases', placeholder: 'Add an alias' } },
    ],
  },
  {
    // ScreenplayText (data-layer plan K9; audit §1.6). Selectable lines, copyable as written.
    id: 'screenplay-text', name: 'ScreenplayText', kind: 'component', section: 'components', group: 'media', component: ScreenplayText,
    examples: [
      { label: 'Opening scene', props: { elements: screenplayElements(compositionData.segments[0]), label: compositionData.segments[0].label, selected: compositionData.segments[0].events[1]?.elementId ?? '' } },
      { label: 'Empty', props: { elements: [], empty: 'This scene has no text.' } },
    ],
  },
  {
    // ScrubNumber (data-layer plan K10; audit §3.12). SpeechControls' bounds and steps,
    // the first consumer's (A8).
    id: 'scrub-number', name: 'ScrubNumber', kind: 'component', section: 'components', group: 'fields', component: ScrubNumber,
    examples: [
      { label: 'Temperature', props: { label: 'Temperature', value: 0.9, min: 0, max: 2, step: 0.05 } },
      { label: 'Top-K', props: { label: 'Top-K', value: 50, min: 1, max: 100, step: 1 } },
      { label: 'Disabled', props: { label: 'Top-P', value: 1, min: 0, max: 1, step: 0.05, disabled: true } },
    ],
  },
  {
    // CommandPalette (data-layer plan K11; audit §3.11). ⌘K. Disabled commands are listed
    // with their reasons.
    id: 'command-palette', name: 'CommandPalette', kind: 'component', section: 'components', group: 'shell', component: CommandPalette,
    examples: [
      { label: 'Every command', props: { commands: paletteCommands } },
      { label: 'Some commands unavailable', props: { commands: unavailableCommands } },
      { label: 'No commands', props: { commands: [] } },
    ],
  },
  {
    // StatusBar (data-layer plan K12; audit §1.15). Undo only when the host passes one.
    id: 'status-bar', name: 'StatusBar', kind: 'component', section: 'components', group: 'shell', component: StatusBar,
    examples: [
      { label: 'Analysis running, another queued', props: { engine: { state: 'ready', label: `khaosd ${engineData.daemonVersion ?? ''} ready`.trim() }, jobs: [{ id: 'scenes', label: 'Analysing scenes', progress: { completed: 12, total: 54 }, elapsedMs: 83_000, remainingMs: 290_000, cancel: () => {} }, { id: 'read', label: 'Reading S48' }] } },
      // At phone width the label truncates and the bar narrows; the count and Cancel stay in view.
      { label: 'Long label: fits a phone', props: { jobs: [{ id: 'scenes', label: 'Extracting scenes, 2 of 2 · EXT. PLATFORM - NIGHT AT THE FAR END OF THE LINE', progress: { completed: 2, total: 2 }, elapsedMs: 83_000, remainingMs: 290_000, cancel: () => {} }], ondetails: () => {}, detailsLabel: 'Activity', detailsIcon: 'clock-counter-clockwise' } },
      { label: 'Extraction starting, no count yet', props: { engine: { state: 'ready', label: 'khaosd ready' }, jobs: [{ id: 'extract', label: 'Extracting entities', elapsedMs: 4_000 }] } },
      // KP10 (#193): a stop that lets the lines in flight finish says so. ILLUSTRATIVE (D62): Alpine Perform's copy, not a capture.
      { label: 'Stop that is not immediate (illustrative)', props: { engine: { state: 'ready', label: 'khaosd ready' }, jobs: [{ id: 'perform', label: 'Performing lines', progress: { completed: 3, total: 12 }, elapsedMs: 41_000, cancel: () => {}, cancelLabel: 'Stop after these lines' }] } },
      { label: 'Result, no Undo', props: { engine: { state: 'ready', label: 'khaosd ready' }, result: { text: 'Cast DESMOND to Desmond' } } },
      { label: 'Offline', props: { engine: { state: 'offline', label: 'khaosd is not running' } } },
      // #162: the details button as the host's Runs toggle, first in the bar and open.
      { label: 'Runs toggle, leading, open', props: { engine: { state: 'ready', label: 'khaosd ready' }, jobs: [{ id: 'scenes', label: 'Analysing scenes', progress: { completed: 12, total: 54 } }], ondetails: () => {}, detailsLabel: 'Runs', detailsIcon: 'clock-counter-clockwise', detailsExpanded: true, detailsControls: 'runs', detailsText: true, detailsPlacement: 'leading' } },
      // The story budget, one dollar limit. ILLUSTRATIVE (D62/D74) amounts in khaosd's shape (khaos-manager #1032).
      { label: 'Story budget: spent of the limit (illustrative)', props: { engine: { state: 'ready', label: 'khaosd ready' }, budget: { kind: 'loaded', usd: '10.00', spentUsd: '1.23', remainingUsd: '8.77' }, onchangebudget: () => {} } },
      { label: 'Story budget: nothing left (illustrative)', props: { engine: { state: 'ready', label: 'khaosd ready' }, budget: { kind: 'loaded', usd: '10.00', spentUsd: '10.00', remainingUsd: '0' }, onchangebudget: () => {} } },
      // ILLUSTRATIVE (D62/D74): account readings in the same loaded-budget payload shape, not a capture.
      { label: 'Account budget: what is left (illustrative)', props: { engine: { state: 'ready', label: 'khaosd ready' }, budgetName: 'Account budget', budgetReads: 'left', budget: { kind: 'loaded', usd: '50.00', spentUsd: '3.17', remainingUsd: '46.83' }, onchangebudget: () => {} } },
      { label: 'Account budget: over (illustrative)', props: { engine: { state: 'ready', label: 'khaosd ready' }, budgetName: 'Account budget', budgetReads: 'left', budget: { kind: 'loaded', usd: '50.00', spentUsd: '51.20', remainingUsd: '-1.20' }, onchangebudget: () => {} } },
      { label: 'Story budget: reading', props: { engine: { state: 'ready', label: 'khaosd ready' }, budget: { kind: 'reading' } } },
      { label: 'Story budget: none set', props: { engine: { state: 'ready', label: 'khaosd ready' }, budget: { kind: 'none' }, onchangebudget: () => {} } },
      { label: 'Story budget: unreadable (illustrative error)', props: { engine: { state: 'ready', label: 'khaosd ready' }, budget: { kind: 'failed', message: 'BUDGET_UNREADABLE: the budget file could not be parsed' }, onchangebudget: () => {} } },
    ],
  },
  {
    // Popover (data-layer plan K13); audit §3.7). Searchable, suggested item first, Esc
    // returns focus to the trigger; the panel floats over the flow.
    id: 'popover', name: 'Popover', kind: 'component', section: 'components', group: 'shell', component: Popover,
    examples: [
      { label: 'Voice picker', props: { label: 'Voice', value: 'Not cast', items: voiceItems, suggested: voiceItems[1]?.id ?? '' } },
      { label: 'Unavailable', props: { label: 'Voice', value: 'Not cast', items: voiceItems, disabledReason: 'The voice list could not be read' } },
    ],
  },
  {
    // Sheet (data-layer plan K14; audit §1.14, §3.15). Names its target; traps and
    // returns the focus. The text-input sheet is Clone's (khaotik-ui#46).
    id: 'sheet', name: 'Sheet', kind: 'component', section: 'components', group: 'shell', component: Sheet,
    examples: [
      { label: 'Delete a read', props: { title: 'Delete Read 2?', target: scenesData[47]?.slugline ?? scenesData[0]?.slugline ?? '', message: 'Its joined audio is removed from the project. The line takes it made stay with their lines.', confirmLabel: 'Delete', tone: 'danger' } },
      { label: 'Clone a repository', props: { title: 'Clone a KSPD repository', target: 'into ~/khaos/projects', confirmLabel: 'Clone', input: { label: 'Repository URL', placeholder: 'git@github.com:…' } } },
      { label: 'A second action', props: { title: 'The scenes need analysing first.', message: 'The places can’t be analysed yet: 1 scene changed since it was analysed and 1 has not been analysed.', secondaryLabel: 'View stale scenes', confirmLabel: 'Resolve…' } },
    ],
  },
  {
    // RenderStrip (data-layer plan K15; audit §3.6). One cell per scene; absent is not missing.
    id: 'render-strip', name: 'RenderStrip', kind: 'component', section: 'components', group: 'charts', component: RenderStrip,
    examples: [
      { label: 'No cells yet', props: { label: 'Scene reads', cells: [] } },
      { label: 'Every scene read', props: { label: 'Scene reads', cells: scenesData.map((s, i) => ({ id: s.id, label: `S${s.number ?? i + 1}`, state: 'ready' })) } },
      { label: 'B4P scenes', props: { label: 'Scene reads', selected: scenesData[2]?.id ?? '', cells: scenesData.map((s, i) => ({ id: s.id, label: `S${s.number ?? i + 1}`, state: i < 6 ? 'ready' : i === 6 ? 'stale' : i < 10 ? 'missing' : null })) } },
    ],
  },
  {
    // EventLog (data-layer plan K16; audit §1.10). The Activity table, virtualised.
    id: 'event-log', name: 'EventLog', kind: 'component', section: 'components', group: 'lists', component: EventLog,
    examples: [
      { label: 'A day of changes', props: { viewportHeight: 360, events: dialoguesData.slice(0, 120).map((d, i) => ({ id: String(120 - i), day: i < 80 ? 'Today' : 'Yesterday', time: `12:${String(i % 60).padStart(2, '0')}`, kind: i % 7 === 0 ? 'import' : 'adjudication', actor: i % 7 === 0 ? 'khaos-tools' : 'jev-1.13', change: `accept · character · ${d.character}` })) } },
      { label: 'Empty', props: { events: [], viewportHeight: 120, empty: 'No committed changes' } },
    ],
  },
  {
    // Checkbox (data-layer plan A6). One include/exclude mark per row: a Review group's
    // occurrences are decided together unless one is unchecked.
    id: 'checkbox', name: 'Checkbox', kind: 'component', section: 'components', group: 'shell', component: Checkbox,
    examples: [
      { label: 'Included', props: { label: 'Include line 12', checked: true } },
      { label: 'Excluded, label hidden', props: { label: 'Include line 40', checked: false, hideLabel: true } },
      { label: 'Disabled', props: { label: 'Include line 7', checked: true, disabled: true } },
    ],
  },
  {
    // RadioChoiceList (khaos-app design 2026-10-12, onboarding step 1). One choice among a
    // few, each caption part of what is chosen. Controlled: the host owns the value.
    id: 'radio-choice-list', name: 'RadioChoiceList', kind: 'component', section: 'components', group: 'shell', component: RadioChoiceList,
    examples: [
      { label: 'Suggested, with its reason', props: {
        label: 'How do you want to run AI?', value: 'hybrid', note: 'Suggested because Ollama is installed on this Mac.',
        options: [
          { value: 'cloud', title: 'In the cloud', caption: 'Use services like OpenAI, Anthropic or OpenRouter with your account. Nothing to install. Quickest to start.' },
          { value: 'local', title: 'On this Mac', caption: 'Run models on your own computer. Private and free to run. Needs downloads and setup, and works best on Apple Silicon.' },
          { value: 'hybrid', title: 'Both', caption: 'Use the cloud for some things and this Mac for others.' },
        ],
      } },
      { label: 'Disabled', props: {
        label: 'How do you want to run AI?', value: 'cloud', disabled: true,
        options: [
          { value: 'cloud', title: 'In the cloud', caption: 'Nothing to install.' },
          { value: 'local', title: 'On this Mac', caption: 'Run models on your own computer.' },
        ],
      } },
    ],
  },
  {
    // EngineDetails (data-layer plan A11; audit §3.9). The welcome window's engine plates, under
    // its rail: what is installed, what each routed capability is served by, and what runs on
    // this computer.
    id: 'engine-details', name: 'EngineDetails', kind: 'component', section: 'components', group: 'shell', component: EngineDetails,
    examples: [
      { label: 'Ready, routed, one engine running', props: {
        engine: { state: 'ready', components: engineComponents },
        routes: [{ capability: 'analysis.text', label: 'Analysis', provider: 'openrouter', model: 'deepseek/deepseek-v4.1-flash' }],
        services: [{ name: 'khaos-synth', state: 'running', ready_to_use: true }, { name: 'ollama', state: 'stopped' }, { name: 'localmlx', state: 'error', provisioned: false }],
      } },
      // The plate's update verdicts (#156): a label-only verdict that eats the row, and the same
      // verdict shortened to a word with `detail` carrying the full sentence.
      { label: 'Update verdicts', props: { engine: { state: 'ready', components: engineComponentsWithVerdicts } } },
      { label: 'Offline, nothing on this computer', props: { engine: {}, services: [] } },
    ],
  },
  {
    // The welcome window is WelcomeWindow's own Basic example; the banners' wording is the
    // app's, and their reasons are illustrative.
    id: 'launcher-window', name: 'LauncherWindow', kind: 'screen', section: 'screens', group: 'launcherWindow', component: LauncherWindow,
    examples: [
      { label: 'Ready', props: {}, snippets: { welcome: launcherWelcome } },
      { label: 'khaosd not reachable (illustrative reason)', props: { offline: { key: 'offline', headline: 'Khaos is not running.', body: 'Your stories are listed, and open once it is.', details: 'connection refused: 127.0.0.1:8765', loginItems: false }, onCheckAgain: () => {}, onReport: () => {} }, snippets: { welcome: launcherWelcome } },
      { label: 'Finish setting up (illustrative reason)', props: { setup: { key: 'setup', details: 'CUSTODY_MISSING: the credential store does not exist yet', failed: '', settling: false }, onRunSetup: () => {} }, snippets: { welcome: launcherWelcome } },
      { label: 'Choose how Khaos runs AI', props: { readiness: { kind: 'introduce' }, onGetStarted: () => {} }, snippets: { welcome: launcherWelcome } },
      { label: 'Something needs attention (illustrative)', props: { readiness: { kind: 'blocked', engine: `khaosd ${engineData.daemonVersion} is running.`, unmet: [{ id: 'python', name: 'Python', verdict: 'missing' }], blocked: [] }, onOpenSetup: () => {} }, snippets: { welcome: launcherWelcome } },
      { label: 'Checking at launch (illustrative states)', props: { checking: true, appVersion: '0.86.0', checks: startupChecks('pending') } },
      { label: 'Open from Git', props: { cloning: true }, snippets: { welcome: launcherWelcome } },
      { label: 'Empty', props: {} },
    ],
  },
  {
    // WelcomeWindow (data-layer plan A11; audit §3.9). The desktop welcome window: an action
    // rail with the engine plates always visible under it, and the stories as ProjectCards sized
    // to the pane (operator: "bring back the cards but adjust to fit").
    id: 'welcome-window', name: 'WelcomeWindow', kind: 'screen', section: 'screens', group: 'launcherWindow', component: WelcomeWindow,
    // No `history`: Project history offered a card's "initialise a repo", which went with the
    // git state Engine's entry does not carry (D109).
    modes: ['path', 'gitSync'],
    examples: [
      { label: 'Basic', props: {
        ...welcomeReady, ...welcomeFor('basic'),
        projects: welcomeProjects,
        ...welcomeHandlers,
      } },
      { label: 'Advanced', props: { ...welcomeReady, ...welcomeFor('advanced'), projects: welcomeProjects, ...welcomeHandlers } },
      { label: 'Advanced · Git sync', props: { ...welcomeReady, ...welcomeFor('advanced', { gitSync: true }), projects: welcomeProjects, ...welcomeHandlers } },
      { label: 'Empty', props: { ...welcomeReady, ...welcomeFor('basic'), projects: [], ...welcomeHandlers } },
      { label: 'No stories, engine offline', props: { projects: [], engine: {} } },
    ],
  },
  {
    // The interpreter for a composed document (D8). It is what makes a published
    // `components/composed/*.json` renderable by a consuming app — JSON nobody
    // can interpret is not publishable in any useful sense.
    //
    // The examples pass the barrel, the other documents and the captured data as
    // PROPS, because all three are host questions: a document says
    // `{ $data: 'scenes' }`, meaning "the scenes collection", and the catalog
    // binds its captures where an app binds its own query. That is what keeps the
    // format portable rather than catalog-specific.
    id: 'composed', name: 'Composed', kind: 'component', section: 'components', group: 'composition', component: Composed,
    examples: composedExamples,
  },
  {
    // The engine's artifact registry. `catalogData` is a live capture of
    // GET /api/catalog/prompts — which returns EVERY kind, not just prompts.
    // The per-kind routes the issue named (#24) are 404; the sectioning here is
    // derived from the `kind` field.
    id: 'resource-catalog', name: 'ResourceCatalog', kind: 'screen', section: 'screens', group: 'resourcesWindow', component: ResourceCatalog,
    examples: [
      { label: 'Populated', props: { artifacts: catalogData.artifacts } },
      { label: 'With body', props: {
        artifacts: catalogData.artifacts,
        selectedId: catalogData.artifacts[0]?.id ?? '',
        body: '# Analyze character\n\nYou are a script analyst. Read the scenes below and\nreturn JSON matching character-schema.json.',
      } },
      // Kept even though the engine now serves every body: one that cannot be
      // fetched must read as listed-not-previewable, not as an error about the
      // artifact, whose registry entry is real and stays on screen.
      { label: 'Not previewable', props: {
        artifacts: catalogData.artifacts,
        selectedId: catalogData.artifacts.find((a) => a.kind === 'schema')?.id ?? '',
        bodyUnavailable: '404 from /api/catalog/prompts/…',
      } },
      { label: 'Empty', props: { artifacts: [] } },
    ],
  },
  {
    // The category rail and pane. Its content comes through the example's `snippets.children`,
    // which exists because this and LabeledField are both components whose job
    // is to wrap what the host supplies — spreading plain props rendered them as
    // empty frames.
    id: 'settings', name: 'Settings', kind: 'screen', section: 'screens', group: 'settingsWindow', component: Settings,
    modes: ['path', 'history', 'gitSync'],
    examples: [
      { label: 'Basic', props: { categories: settingsPanesFor('basic'), selected: 'providers' }, snippets: { children: [...pathRows('basic'), ...providerRows] } },
      { label: 'Advanced', props: { categories: settingsPanesFor('advanced'), selected: 'providers' }, snippets: { children: [...pathRows('advanced'), ...providerRows] } },
      { label: 'Advanced · Project history', props: { categories: settingsPanesFor('advanced'), selected: 'providers' }, snippets: { children: [...pathRows('advanced', { history: true }), ...providerRows] } },
      { label: 'Advanced · Git sync', props: { categories: settingsPanesFor('advanced'), selected: 'providers' }, snippets: { children: [...pathRows('advanced', { history: true, gitSync: true }), ...providerRows] } },
      { label: 'General', props: { categories: settingsPanesFor('basic'), selected: 'general' }, snippets: { children: generalRows } },
      { label: 'Empty', props: { categories: [], selected: '' } },
    ],
  },
  {
    // The path block, the engines and the engine's version are captured (setup.json,
    // services.json, engine.json); routing rows, the port and the pid are illustrative.
    id: 'settings-window', name: 'SettingsWindow', kind: 'screen', section: 'screens', group: 'settingsWindow', component: SettingsWindow,
    examples: [
      { label: 'Providers · Basic (captured path)', props: { panes: settingsPanesFor('basic'), pane: 'providers', path: settingsWindowPath(false), onChoosePath: () => {} } },
      { label: 'Providers · Advanced (captured path)', props: { panes: settingsPanesFor('advanced'), pane: 'providers', path: settingsWindowPath(true), onToggleFeature: () => {} } },
      { label: 'Routing (illustrative)', props: { panes: settingsPanesFor('advanced'), pane: 'routing', routing: settingsWindowRouting, onChooseRoute: () => {} } },
      { label: 'On-device Engines (captured)', props: { panes: settingsPanesFor('advanced'), pane: 'engines', engines: { kind: 'loaded', rows: servicesData }, onStartEngine: () => {}, onStopEngine: () => {}, onProvisionEngine: () => {} } },
      { label: 'Engine (captured version)', props: { panes: settingsPanesFor('basic'), pane: 'engine', engine: { version: engineData.daemonVersion, host: '127.0.0.1', port: 8765, pid: 4242, uptime: '2 h 14 min' } } },
      { label: 'General', props: { panes: settingsPanesFor('basic'), pane: 'general', appearances: [{ value: 'system', label: 'System' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }], appearance: 'system', appVersion: '0.86.0', onAppearance: () => {} } },
      { label: 'Reading', props: { panes: settingsPanesFor('basic'), pane: 'providers', status: { kind: 'loading' } } },
      { label: 'Could not read (illustrative message)', props: { panes: settingsPanesFor('basic'), pane: 'providers', status: { kind: 'failed', message: 'khaosd is not running.' } } },
      { label: 'Empty', props: { panes: [], pane: '' } },
    ],
  },
  {
    // The detail is khaos-tools' own, from the captured staleness read; the headline and the fix
    // labels are the app's.
    id: 'stale-sheet', name: 'StaleSheet', kind: 'component', section: 'screens', group: 'dataLayer', component: StaleSheet,
    emptyNotApplicable: 'The sheet exists only to show a refused analysis; there is no empty refusal.',
    examples: [
      { label: 'View and Resolve (captured detail)', props: { headline: 'Some scenes need analysis first', detail: staleCharacter?.details?.[0] ?? '', projectTitle: 'BROKEN IN 4 PLACES', viewLabel: 'View stale scenes', resolveLabel: 'Resolve…', onView: () => {}, onResolve: () => {}, onCancel: () => {} } },
      { label: 'View only, Resolve could not clear it', props: { headline: 'Some scenes need analysis first', detail: staleCharacter?.details?.[0] ?? '', projectTitle: 'BROKEN IN 4 PLACES', viewLabel: 'View stale scenes', onView: () => {}, onCancel: () => {} } },
    ],
  },
  {
    id: 'project-status-hud', name: 'ProjectStatusHUD', kind: 'component', section: 'screens', group: 'dataLayer', component: ProjectStatusHUD,
    examples: [
      { label: 'A job running', props: { active: true, jobs: [{ id: 'scenes', label: 'Analysing scenes', progress: { completed: 12, total: 57 } }] } },
      { label: 'A result', props: { active: true, result: { text: 'Cast DESMOND to Desmond' } } },
      { label: 'Empty', props: { active: true } },
      // #163 (D122): with ondetails and nothing running, the bar's row holding only the toggle.
      { label: 'Idle, the toggle only', props: { active: true, ondetails: () => {}, detailsLabel: 'Runs', detailsIcon: 'clock-counter-clockwise', detailsExpanded: true, detailsControls: 'runs', detailsText: true, detailsPlacement: 'leading' } },
    ],
  },
  {
    // The data-layer window: one example per destination, each pane its own captured fixture.
    id: 'shell', name: 'Shell', kind: 'screen', section: 'screens', group: 'dataLayer', component: Shell,
    examples: [
      shellDestination('characters', 'Characters'),
      shellDestination('scenes', 'Scenes'),
      shellDestination('places', 'Places'),
      shellDestination('objects', 'Objects'),
      shellDestination('images', 'Images'),
      shellDestination('audio', 'Audio'),
      { ...shellDestination('characters', 'Characters'), label: 'Source list hidden (captured panes)', props: { ...shellWindow('characters', 'Characters'), layout: { ...dockStory, collapsed: true } } },
      { ...shellDestination('characters', 'Characters'), label: 'Nothing selected (captured panes)', props: { ...shellWindow('characters', 'Characters'), hasSelection: false } },
      // Khaos Cloud has no voice or media yet, and its client passes no such commands (operator,
      // 2026-11-10: "mobile=cloud"; "Host decides"). On a phone the bar then draws no More.
      { ...shellDestination('characters', 'Characters'), label: 'On Cloud: no voice commands yet (captured panes)', props: { ...shellWindow('characters', 'Characters'), commands: [], hasSelection: false } },
      { ...shellDestination('scenes', 'Scenes'), label: 'A job running', props: { ...shellWindow('scenes', 'Scenes'), jobs: [{ id: 'scenes', label: 'Analysing scenes', progress: { completed: 12, total: 57 } }] } },
      { ...shellDestination('characters', 'Characters'), label: 'Story update failed (illustrative message)', props: { ...shellWindow('characters', 'Characters'), snapshotError: 'khaosd is not running.', onRetrySnapshot: () => {} } },
      // ILLUSTRATIVE (D62): the host's toolbar cells (#87, D-15). The budget and the identity are
      // stand-ins, the identity the account-menu fixture's "Named"; the panes are captured.
      {
        ...shellDestination('characters', 'Characters'),
        label: 'In a story window, wide: home, budget and account (illustrative)',
        props: { ...shellWindow('characters', 'Characters'), snapshotError: 'khaosd is not running.', onRetrySnapshot: () => {} },
        snippets: {
          ...shellDestination('characters', 'Characters').snippets,
          toolbarLeading: [{ component: KhaosLogo, props: { size: 20 } }],
          toolbarTrailing: [
            { component: Button, props: { variant: 'tool', children: buttonLabel('$12.40 left') } },
            { component: AccountMenu, props: { name: 'Ada Lovelace', email: 'ada@example.com', size: 24, places: [{ label: 'Settings', href: '#settings', icon: 'gear-six' }, { label: 'Account', href: '#account', icon: 'user' }] } },
          ],
        },
      },
      // ILLUSTRATIVE (D62): at phone width the account menu holds the budget (D-15); same stand-ins.
      {
        ...shellDestination('characters', 'Characters'),
        label: 'In a story window, phone: home and account (illustrative)',
        props: { ...shellWindow('characters', 'Characters'), phone: true, snapshotError: 'khaosd is not running.', onRetrySnapshot: () => {} },
        snippets: {
          ...shellDestination('characters', 'Characters').snippets,
          toolbarLeading: [{ component: KhaosLogo, props: { size: 20 } }, { component: Icon, props: { name: 'caret-down' } }],
          toolbarTrailing: [
            { component: AccountMenu, props: { name: 'Ada Lovelace', email: 'ada@example.com', places: [{ label: 'Usage · $12.40 left', href: '#usage', icon: 'coins' }, { label: 'Settings', href: '#settings', icon: 'gear-six' }] } },
          ],
        },
      },
      {
        // The full Overview screen in the window (operator, 2026-11-10: "let's assemble the full
        // overview screen with sidebar, header and such for review in catalog").
        label: 'Overview (captured reads and verdict, illustrative spend)',
        props: { ...shellWindow('characters', 'Characters'), modes: [{ value: 'overview', label: 'Overview' }, ...shellWindow('characters', 'Characters').modes], presentation: 'overview', budget: overviewStrip.budget, onProjectSettings: () => {} },
        snippets: { overview: [{ component: StoryOverviewScreen, props: { title: 'B4P', ...overviewReads, strip: overviewStrip, onRevealScene: () => {} } }] },
      },
      { label: 'Empty', props: { title: 'Untitled', layout: dockStory, panels: dockPanels, sections: [], workspace: 'story', destination: 'characters' } },
    ],
  },
  {
    // A refused action's fixes beside khaosd's words. Fix labels are the app's
    // (khaos-app src/app/refusal-offer.ts:16-22); the headline is khaosd's outcome title,
    // which has no capture, so it is illustrative (D62). The detail is a captured reason.
    id: 'refusal-offer', name: 'RefusalOffer', kind: 'component', section: 'screens', group: 'dataLayer', component: RefusalOffer,
    examples: [
      { label: 'Stale scenes (illustrative headline)', props: { offer: { headline: 'Some scenes need analysis first', detail: staleCharacter?.details?.[0] ?? '', fixes: [{ kind: 'view-scenes', label: 'View stale scenes' }, { kind: 'resolve', label: 'Resolve…' }] } } },
      { label: 'Empty', props: { offer: { headline: 'The engine refused this', fixes: [] } } },
    ],
  },
  {
    id: 'provider-disclosure', name: 'ProviderDisclosure', kind: 'component', section: 'screens', group: 'setupWindow', component: ProviderDisclosure,
    examples: [
      // khaosd's own disclosure, captured in setup.json.
      { label: setupData.disclosures[0]?.title ?? 'Disclosure', props: { disclosure: setupData.disclosures[0] ?? null } },
      { label: 'Empty', props: { disclosure: null } },
    ],
  },
  {
    // The launcher's and Setup's one confirmation; its wording follows the setup path.
    id: 'finish-setup-confirm', name: 'FinishSetupConfirm', kind: 'component', section: 'screens', group: 'launcherWindow', component: FinishSetupConfirm,
    modes: ['path'],
    examples: [
      { label: 'Basic', props: { open: true, basic: true } },
      { label: 'Advanced', props: { open: true, basic: false } },
      { label: 'Empty', props: { open: false } },
    ],
  },
  {
    // Sentences are QuitModel.sentence's (khaos-app src/app/quit.svelte.ts:58-63).
    id: 'quit-prompt', name: 'QuitPrompt', kind: 'component', section: 'screens', group: 'launcherWindow', component: QuitPrompt,
    examples: [
      { label: 'An analysis is running', props: { open: true, sentence: "An analysis is still running. If you let it finish, it keeps using your AI account until it's done." } },
      { label: 'Analysis and sign-in', props: { open: true, sentence: "An analysis is still running, and a sign-in is still waiting in your browser. If you let the analysis finish, it keeps using your AI account until it's done." } },
      { label: 'Quitting', props: { open: true, busy: true, sentence: 'A sign-in is still waiting in your browser.' } },
      { label: 'Empty', props: { open: false } },
    ],
  },
  {
    id: 'generation-failure-details', name: 'GenerationFailureDetails', kind: 'component', section: 'screens', group: 'scenes', component: GenerationFailureDetails,
    examples: [
      { label: 'Provider refused (illustrative)', props: { generation: illustrativeFailure, copy: () => Promise.resolve() } },
      { label: 'Empty', props: { generation: { id: 'gen_ok' } } },
    ],
  },
  {
    id: 'analysis-stale', name: 'AnalysisStale', kind: 'component', section: 'screens', group: 'characters', component: AnalysisStale,
    examples: [
      { label: staleCharacter ? `${staleCharacter.name} (captured)` : 'Stale', props: { standing: staleCharacter } },
      { label: 'Empty', props: { standing: { state: 'current', reasons: [], details: [] } } },
    ],
  },
  {
    id: 'image-thumb', name: 'ImageThumb', kind: 'component', section: 'screens', group: 'images', component: ImageThumb,
    examples: [
      { label: 'Reference (illustrative)', props: { src: madisonFigure, name: 'Madison', kind: 'character', width: 3, height: 4 } },
      { label: 'Table row', props: { src: madisonFigure, name: 'Madison', kind: 'character', square: true } },
      { label: 'Empty', props: { src: '', name: 'Madison', kind: 'character', width: 3, height: 4 } },
    ],
  },
  {
    id: 'subject-images', name: 'SubjectImages', kind: 'component', section: 'screens', group: 'characters', component: SubjectImages,
    examples: [
      { label: 'Images (illustrative)', props: { read: { kind: 'loaded', rows: [{ referenceId: 'ref-front', label: 'Front' }, { referenceId: 'ref-side', label: 'Side' }] }, urls: { 'ref-front': madisonFigure }, kind: 'character' } },
      { label: 'Reading', props: { read: { kind: 'loading' } } },
      { label: 'Read failed', props: { read: { kind: 'failed', message: 'subject not found' } } },
      { label: 'Empty', props: { read: { kind: 'loaded', rows: [] }, kind: 'character' } },
    ],
  },
  {
    id: 'playback-event-inspector', name: 'PlaybackEventInspector', kind: 'component', section: 'screens', group: 'storyPlayer', component: PlaybackEventInspector,
    examples: [
      { label: 'A captured line', props: {
        scene: evictionPlayback({ takeId: 'read-1' }),
        event: evictionLine ? { elementType: evictionLine.elementType, characterName: evictionLine.characterName, text: evictionLine.text, start: (evictionLine.startMs ?? 0) / 1000, duration: evictionLine.durationMs ? evictionLine.durationMs / 1000 : null } : null,
        character: evictionSpeaker ? { id: evictionSpeaker.id, name: evictionSpeaker.name } : undefined,
        portrait: madisonFigure,
      } },
      { label: 'Empty', props: { scene: evictionPlayback(null), event: null } },
    ],
  },
  {
    // The captured scene read on its own timeline: scene-read.json's lines and peaks.
    id: 'read-timeline', name: 'ReadTimeline', kind: 'component', section: 'screens', group: 'scenes', component: ReadTimeline,
    examples: [
      // The captured-read examples are hidden (frame §2c, §6): their subject is a khaosd recording.
      { label: 'Opening', props: { state: { kind: 'loading' } } },
      { label: 'Empty', props: { state: { kind: 'failed', message: 'scene take not found' } } },
    ],
  },
  {
    // A captured place that is only named in three scenes (locations.json).
    id: 'identity-side', name: 'IdentitySide', kind: 'component', section: 'screens', group: 'places', component: IdentitySide,
    examples: [
      { label: namedPlace ? `${namedPlace.name} (captured)` : 'Place', props: {
        kind: 'location', item: namedPlace,
        named: (namedPlace?.mentionedSceneIds ?? []).map((id) => ({ id, label: scenesData.find((sc) => sc.id === id)?.slugline || id })),
        deletable: false,
      } },
      { label: 'Deletable', props: { kind: 'location', item: namedPlace, named: [], deletable: true, deleteMessage: 'It is removed from the story. The scenes that named it keep their text.' } },
      { label: 'Empty', props: { kind: 'location', item: null } },
    ],
  },
  {
    // Madison's first captured line (dialogues.json). Takes are the illustrative set (D62);
    // billing and the refusal are the states the app's preview reports.
    id: 'dialogue-inspector', name: 'DialogueInspector', kind: 'component', section: 'screens', group: 'characters', component: DialogueInspector,
    examples: [
      { label: 'Takes', props: { line: madisonLine, speaker: 'Madison', position: { n: 1, of: 3 }, takesOffered: true, takes: illustrativeTakes } },
      { label: 'Billed voice', props: { line: madisonLine, speaker: 'Madison', position: null, takesOffered: true, takes: [], billedBy: 'Gemini TTS' } },
      { label: 'Voice not locked', props: { line: madisonLine, speaker: 'Madison', position: null, takesOffered: true, takes: [], refusal: 'Madison is cast to a voice that is not locked.', lockVoices: [{ voiceProfileId: 'vp-madison', voiceName: 'Madison' }], onLockVoice: () => {} } },
      { label: 'Empty', props: { line: madisonLine, speaker: 'Madison', position: null, takesOffered: false } },
    ],
  },
  {
    // An action line's event view, and a line the composition does not hold.
    id: 'line-inspector', name: 'LineInspector', kind: 'component', section: 'screens', group: 'scenes', component: LineInspector,
    examples: [
      { label: 'An action line', props: { event: evictionAction ? { elementType: 'action', text: evictionAction.text } : null, backLabel: 'Back to the scene' } },
      { label: 'A dialogue line', props: { event: evictionLine ? { elementType: 'dialogue', text: evictionLine.text, characterName: evictionLine.characterName, characterId: evictionLine.characterId } : null, backLabel: 'Back to the scene' },
        snippets: { dialogue: [{ component: DialogueInspector, props: { line: madisonLine, speaker: 'Madison', takesOffered: true, takes: illustrativeTakes } }] } },
      { label: 'Empty', props: { event: null, backLabel: 'Back to the scene' } },
    ],
  },
  {
    // The captured read is the one take (scene-read.json); the narrator and refusal states
    // are the ones the app's casting reports.
    id: 'scene-reads', name: 'SceneReads', kind: 'component', section: 'screens', group: 'scenes', component: SceneReads,
    examples: [
      { label: 'A chosen read', props: { sceneHeading: sceneReadData.sceneHeading, takes: sceneReadTakes, chosenId: sceneReadTakes[0]?.id ?? '', canDownload: true, narrator: { status: 'usable' }, skipped: [] } },
      { label: 'Narrator not locked', props: { sceneHeading: sceneReadData.sceneHeading, takes: sceneReadTakes, chosenId: '', narrator: { status: 'notLocked', name: 'Narrator', voiceProfileId: 'vp-narrator' }, onLockVoice: () => {}, unchosenIds: sceneReadTakes.map((t) => t.id) } },
      { label: 'No narrator', props: { sceneHeading: sceneReadData.sceneHeading, takes: [], narrator: { status: 'unset' }, canChooseNarrator: true } },
      { label: 'Hosted playback', props: { sceneHeading: sceneReadData.sceneHeading, playback: 'hosted', takes: sceneReadTakes, chosenId: sceneReadTakes[0]?.id ?? '', onOpen: () => {} } },
      { label: 'Empty', props: { sceneHeading: sceneReadData.sceneHeading, takes: [], narrator: { status: 'usable' } } },
    ],
  },
  ...characterPanes,
  ...scenePanes,
  ...placePanes,
  ...mediaPanes,
  ...reviewPanes,
  ...windowPanes,
]

// ---- navigation structure ----------------------------------------------------
// Lives in ./taxonomy.js, which the taxonomy gate imports directly.
export { SECTION_ORDER, SECTION_LABELS, APP_GROUP_LABELS, APP_GROUPS_IN_APP, SECTION_GROUPS, SECTION_EMPTY, GROUP_LABELS, GROUP_ORDER, CREATABLE_IN, GROUP_EMPTY } from './taxonomy.js'

// ── flows ──────────────────────────────────────────────────────────────────
//
// A flow is an ORDERED REFERENCE to screens that already exist, not a copy of
// them and not a new place for them to live. A screen is filed once, under
// `screens`; a flow names its ids in the order you walk them:
//
//   { id: 'first-run', name: 'First run', section: 'flows', group: 'flows',
//     kind: 'flow', steps: ['launcher-window', 'shell'] }
//
// `steps` holds ids rather than components so a flow cannot drift from the
// screen it claims to show — change the screen and every flow through it
// follows. It is the same reason `parse.js` reads `tokens.css` back instead of
// restating it.
//
// A flow carries no per-step caption. Mobbin's flows carry a position and
// nothing else, and the one thing a caption per frame reliably does is go stale
// against the screen beside it.
//
// `components/composed/first-run.json` publishes `splash → launcher-window → shell`,
// cited from khaos-app's own source at 684accd: the splash runs the system checks
// before any other window (`src/main.ts:279`), the launcher is the front door
// (`src/main.ts:873`), and every story opens in the data-layer window
// (`src/domain/surface.ts:176`). Setup opens only when asked (`src/main.ts:308`), so
// it is not a step. A sequence comes from the app's source, never from prop names.
// A flow lives in components/composed/ because a `kind: 'flow'` entry HERE reaches
// no renderer in either mode.

/**
 * Resolve a flow's steps to the screen fixtures they name.
 *
 * Returns `{ steps, missing }` rather than throwing: the catalog's job is to
 * report a gap, and a flow naming a screen that has been renamed should fail a
 * gate with the id in hand, not blank a strip at runtime.
 *
 * @param {{ steps?: string[] }} flow
 * @param {Array<{ id: string, section: string }>} registry
 */
/**
 * What a flow step may name: a screen.
 *
 * ONE TEST, because there is now one kind of screen. A composed screen files in
 * the Screens section beside the hand-authored ones — whether it was typed in
 * Svelte or composed in JSON is provenance, not category, exactly as the Svelte
 * badge treats it. The `|| kind === 'page'` this used to carry existed only
 * because composed screens were filed somewhere else, which was a consequence of
 * Compose being its own destination rather than a considered call.
 *
 * It stays a SECTION test rather than becoming `kind === 'screen'`, which reads
 * better and is wrong: the six BrandKit specimens carry `kind: 'screen'` with
 * `section: 'brandkit'`, and a flow stepping through the colour palette is not a
 * journey.
 */
export const isFlowStep = (f) => f.section === 'screens'

export const resolveFlowSteps = (flow, registry = fixtures) => {
  const screens = new Map(registry.filter(isFlowStep).map((f) => [f.id, f]))
  const steps = []
  const missing = []
  for (const id of flow?.steps ?? []) {
    const screen = screens.get(id)
    if (screen) steps.push(screen)
    else missing.push(id)
  }
  return { steps, missing }
}
