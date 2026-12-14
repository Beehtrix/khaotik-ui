/**
 * The groups whose options match a query. The query is trimmed, and a blank one matches
 * everything. An option matches when its own text or its group's heading contains the
 * query, both folded alike. A group left with no option is dropped, heading and all. A
 * flat list is one group labelled '', so only its option text can match.
 * @param {readonly FilterGroup[]} groups
 * @param {string} query
 * @returns {FilterGroup[]}
 */
export function filterFacetGroups(groups: readonly FilterGroup[], query: string): FilterGroup[];
/**
 * A heading and its options; a flat list is one group labelled ''.
 */
export type FilterGroup = {
    label: string;
    options: readonly string[];
};
