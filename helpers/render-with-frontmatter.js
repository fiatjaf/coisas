module.exports = function renderWithFrontmatter (content, metadata, repoSlug, rawFrontmatter) {
  let rawgithuburl = RegExp(
      '\\]\\(https:\\/\\/raw.githubusercontent.com\\/' + repoSlug + '\\/master', 'g')

  var full = ''
  content = content || ''

  // A Hugo TOML frontmatter block ('+++'-delimited) is preserved
  // verbatim rather than being parsed into metadata. gray-matter
  // does not parse it, and round-tripping it through the markdown
  // editor escapes the delimiters ('\+++') and mangles its contents.
  // state.js strips the block from the file being edited and passes
  // it back here as rawFrontmatter; also recognizing a block that is
  // still present in content covers content that bypassed that
  // stripping (and unescapes delimiters escaped by the editor).
  let toml = extractTomlFrontmatter(content)
  if (toml) {
    full += toml.rawFrontmatter + '\n'
    content = toml.content
  } else if (rawFrontmatter) {
    full += rawFrontmatter.replace(/\n$/, '') + '\n'
  } else if (metadata && Object.keys(metadata).length) {
    let meta = Object.keys(metadata).map(k =>
      `${k}: ${JSON.stringify(metadata[k])}`
    ).join('\n')

    full += '---\n' + meta + '\n---\n'
  }

  full += content.replace(rawgithuburl, '](')
  return full
}

module.exports.extractTomlFrontmatter = extractTomlFrontmatter

// If text starts with a '+++'-delimited frontmatter block, return
// {rawFrontmatter, content} with the block kept verbatim (a '\'
// escaping the delimiters is removed) and content being the rest
// of the text. Otherwise return null.
function extractTomlFrontmatter (text) {
  if (!text) return null

  var lines = text.split('\n')
  var delimiter = /^\\?\+{3}[ \t]*\r?$/
  if (!delimiter.test(lines[0])) return null

  for (var i = 1; i < lines.length; i++) {
    if (delimiter.test(lines[i])) {
      var block = lines.slice(0, i + 1)
      block[0] = block[0].replace(/^\\/, '')
      block[i] = block[i].replace(/^\\/, '')
      return {
        rawFrontmatter: block.join('\n'),
        content: lines.slice(i + 1).join('\n')
      }
    }
  }

  return null
}
