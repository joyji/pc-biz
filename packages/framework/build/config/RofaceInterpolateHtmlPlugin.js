/**
 * Copyright (c) 2015-present, Facebook, Inc.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

// This Webpack plugin lets us interpolate custom variables into `index.html`.
// Usage: `new InterpolateHtmlPlugin(HtmlWebpackPlugin, { 'MY_VARIABLE': 42 })`
// Then, you can use %MY_VARIABLE% in your `index.html`.

// It works in tandem with HtmlWebpackPlugin.
// Learn more about creating plugins like this:
// https://github.com/ampedandwired/html-webpack-plugin#events

'use strict';

function escapeStringRegexp(str) {
	var matchOperatorsRe = /[|\\{}()[\]^$+*?.]/g;
	if (typeof str !== 'string') {
		throw new TypeError('Expected a string');
	}
	return str.replace(matchOperatorsRe, '\\$&');
}

class RofaceInterpolateHtmlPlugin {
	constructor(htmlWebpackPlugin, replacements) {
		this.htmlWebpackPlugin = htmlWebpackPlugin;
		this.replacements = replacements;
	}

	apply(compiler) {
		compiler.hooks.compilation.tap('RofaceInterpolateHtmlPlugin', compilation => {
			this.htmlWebpackPlugin
				.getHooks(compilation)
				.beforeEmit.tap('RofaceInterpolateHtmlPlugin', data => {
				// Run HTML through a series of user-specified string replacements.
				Object.keys(this.replacements).forEach(key => {
					const value = typeof this.replacements[key] === 'function' ? this.replacements[key]() : this.replacements[key];
					data.html = data.html.replace(
						new RegExp('%' + escapeStringRegexp(key) + '%', 'g'),
						value
					);
				});
			});
		});
	}
}

module.exports = RofaceInterpolateHtmlPlugin;
