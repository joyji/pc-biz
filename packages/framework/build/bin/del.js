var fs = require('fs');
var path = require('path');

const dirs = ['appframe', 'app']

function delAutoJsFiles(dirs, context) {
	dirs.forEach(each => {
		let p = path.resolve(context, each)
		if (each.includes('.')) {
			if (each === '.rof.index.js') {
				fs.unlinkSync(p)
			}
		} else {
			let a = fs.readdirSync(p, {withFileTypes: true})
			a.forEach(a1 => {
				let p2 = path.resolve(p, a1.name)
				if (a1.isFile() && a1.name === '.rof.index.js') {
					fs.unlinkSync(p2)
				} else if (a1.isDirectory()) {
					delAutoJsFiles(fs.readdirSync(p2), path.join(context, each, a1.name))
				}
			})
		}
	})
}

delAutoJsFiles(dirs, './')
