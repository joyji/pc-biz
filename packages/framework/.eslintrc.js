module.exports = {
	"env": {
		"browser": true,
		"es2021": true
	},
	"extends": [
		"standard",
		"plugin:vue/vue3-essential",
		'@vue/eslint-config-prettier/skip-formatting'
	],
	"overrides": [
		{
			"env": {
				"node": true
			},
			"files": [
				".eslintrc.{js,cjs}"
			],
			"parserOptions": {
				"sourceType": "script"
			}
		}
	],
	"parserOptions": {
		"ecmaVersion": "latest",
		"sourceType": "module"
	},
	"plugins": [
		"vue"
	],
	"rules": {
		"no-return-assign": 0,
		"vue/multi-word-component-names": 0,
		// vue属性全局引入导致报错，先关闭
		"no-undef": 0,
		// map 没有return
		"array-callback-return": 0,
		"no-unused-vars": 0,
		"no-use-before-define": 0,
		"n/no-callback-literal": 0,
		"no-eval": 0
	}
}
