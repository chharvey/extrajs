export default {
	name:                                'extrajs',
	entryPoints:                         ['./src/index.ts'],
	tsconfig:                            './src/tsconfig.json',
	useFirstParagraphOfCommentAsSummary: true,
	includeVersion:                      true,
	gitRevision:                         'gh-pages',
	out:                                 './docs/api/',
	githubPages:                         false, // when `false`, does not generate a `.nojekyll` file to prevent GitHub Pages from using Jekyll
};
