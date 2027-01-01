import type { ComponentProps } from 'react';
import type {
  AccentColorPicker,
  AccentColorPickerProps,
  AppVersionLabel,
  AppVersionLabelProps,
  AudioRecorder,
  AudioRecorderProps,
  DocumentScrollbar,
  DocumentScrollbarProps,
  InlineDimensionPair,
  InlineDimensionPairProps,
  InspectorInfoPopover,
  InspectorInfoPopoverProps,
  JobStatusIndicator,
  JobStatusIndicatorProps,
  LiveAudioWaveform,
  LiveAudioWaveformProps,
  PanelBody,
  PanelBodyProps,
  PreferenceSelectionTile,
  PreferenceSelectionTileProps,
  SelectionCheck,
  SelectionCheckProps,
  VisualHint,
  VisualHintProps,
} from '@bb-studio/ui';

type Matches<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Assert<T extends true> = T;

// Named public props are discoverable from the packed root, and expose precisely
// the actual component contract rather than a second independently maintained shape.
export type PublicPropsContract = [
  Assert<Matches<AccentColorPickerProps, ComponentProps<typeof AccentColorPicker>>>,
  Assert<Matches<AppVersionLabelProps, ComponentProps<typeof AppVersionLabel>>>,
  Assert<Matches<AudioRecorderProps, ComponentProps<typeof AudioRecorder>>>,
  Assert<Matches<DocumentScrollbarProps, ComponentProps<typeof DocumentScrollbar>>>,
  Assert<Matches<InlineDimensionPairProps, ComponentProps<typeof InlineDimensionPair>>>,
  Assert<Matches<InspectorInfoPopoverProps, ComponentProps<typeof InspectorInfoPopover>>>,
  Assert<Matches<JobStatusIndicatorProps, ComponentProps<typeof JobStatusIndicator>>>,
  Assert<Matches<LiveAudioWaveformProps, ComponentProps<typeof LiveAudioWaveform>>>,
  Assert<Matches<PanelBodyProps, ComponentProps<typeof PanelBody>>>,
  Assert<Matches<PreferenceSelectionTileProps, ComponentProps<typeof PreferenceSelectionTile>>>,
  Assert<Matches<SelectionCheckProps, ComponentProps<typeof SelectionCheck>>>,
  Assert<Matches<VisualHintProps, ComponentProps<typeof VisualHint>>>,
];
