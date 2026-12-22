const content = require('./src/js/content.js');

const longDate = d => new Date(d + 'T12:00:00Z')
  .toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

module.exports = function (eleventyConfig) {
  ['css', 'js', 'img', 'fonts', 'audio'].forEach(dir => eleventyConfig.addPassthroughCopy('src/' + dir));

  // Everything in content.js is available to the page templates.
  eleventyConfig.addGlobalData('site', content.site);
  eleventyConfig.addGlobalData('bio', content.bioText);
  eleventyConfig.addGlobalData('projects', content.projects);
  eleventyConfig.addGlobalData('links', content.links);
  eleventyConfig.addGlobalData('posts', content.blogPosts.filter(p => !p.draft));

  eleventyConfig.addFilter('longDate', longDate);
  eleventyConfig.addFilter('rssDate', d => new Date(d + 'T12:00:00Z').toUTCString());
  eleventyConfig.addFilter('paragraphs', text => text.trim().split(/\n\s*\n/));

  return { dir: { input: 'src', output: '_site' } };
};
