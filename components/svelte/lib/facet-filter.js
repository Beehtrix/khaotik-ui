// FacetMenu's long-menu matching (#228). Pure, so the folding rule and the group drop are
// tested without a rendered menu.

/** @typedef {{ label: string, options: readonly string[] }} FilterGroup A heading and its options; a flat list is one group labelled ''. */

/**
 * Text folded for matching: decomposed, combining marks removed, lower-cased. "QUÉBEC"
 * and "quebec" fold alike.
 * @param {string} text
 * @returns {string}
 */
const fold = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/**
 * The groups whose options match a query. The query is trimmed, and a blank one matches
 * everything. An option matches when its own text or its group's heading contains the
 * query, both folded alike. A group left with no option is dropped, heading and all. A
 * flat list is one group labelled '', so only its option text can match.
 * @param {readonly FilterGroup[]} groups
 * @param {string} query
 * @returns {FilterGroup[]}
 */
export function filterFacetGroups(groups, query) {
  const wanted = fold(query.trim())
  if (!wanted) return [...groups]
  return groups
    .map((group) => fold(group.label).includes(wanted) ? group : { label: group.label, options: group.options.filter((option) => fold(option).includes(wanted)) })
    .filter((group) => group.options.length > 0)
}
