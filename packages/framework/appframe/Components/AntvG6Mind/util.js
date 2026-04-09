/**
 * Created by jkwu on 2019-08-19.
 */
export const strLen = (str) => {
	let len = 0
	// if(!str) {
	//   return len;
	// }
	for (let i = 0; i < str.length; i++) {
		if (str.charCodeAt(i) > 0 && str.charCodeAt(i) < 128) {
			len++
		} else {
			len += 2
		}
	}
	return len
}

export const fittingString = (c, str, maxWidth) => {
	const width = str.length * 5
	const ellipsis = '…'
	if (width > maxWidth) {
		const actualLen = Math.floor(maxWidth / 5)
		c.attr('text', str.substring(0, actualLen) + ellipsis)
		c.cfg.tooltip = str
	}
}

export const COLLAPSE_ICON = (x, y, r) => [['M', x, y], ['a', r, r, 0, 1, 0, r * 2, 0], ['a', r, r, 0, 1, 0, -r * 2, 0], ['M', x + 2, y], ['L', x + 2 * r - 2, y]]
export const EXPAND_ICON = (x, y, r) => [['M', x, y], ['a', r, r, 0, 1, 0, r * 2, 0], ['a', r, r, 0, 1, 0, -r * 2, 0], ['M', x + 2, y], ['L', x + 2 * r - 2, y], ['M', x + r, y - r + 2], ['L', x + r, y + r - 2]]

export const useKey = ['customerValue', 'nodeSum', 'isCycle']
export const nodeWidthValue = {level0: 200, level1: 206, levelelse: 225}
