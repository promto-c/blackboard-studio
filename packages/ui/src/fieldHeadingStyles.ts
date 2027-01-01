/** Internal shared heading rules for Field and FieldHeader.
 *
 * Secondary descriptions have zero flex basis so their length cannot steal
 * width from short primary labels. Both still shrink if the row itself is too
 * narrow, preserving ellipsis rather than overflowing action controls.
 */
export const FIELD_HEADING_LABEL_CLASS =
  'min-w-0 max-w-full flex-[0_1_auto] truncate text-xs font-medium text-gray-400';
export const FIELD_HEADING_DESCRIPTION_CLASS =
  'min-w-0 flex-[1_1_0%] truncate text-[11px] leading-4 text-gray-500';
