/**
 * Created by jkwu on 2019-08-19.
 */
const ERROR_COLOR = '#F5222D'
export const nodeConfig = (node) => {
	if (node.nodeError) {
		return {
			basicColor: ERROR_COLOR,
			fontColor: '#FFF',
			borderColor: ERROR_COLOR,
			bgColor: '#E66A6C'
		}
	}
	let config = {
		basicColor: '#4a4747',
		fontColor: '#4a4747',
		rootFontColor: 'rgb(55,89,138)',
		borderColor: 'transparent',
		selectedColor: '#000000',
		bgColor: 'rgb(239,239,239)',
		rootnodeHeight: 20,
		childnodeHeight: 18,
		rootFontY: 20,
		childFontY: 18
	}
	switch (node.type) {
		case 'root': {
			config = {
				basicColor: '#E3E6E8',
				fontColor: 'rgba(0,0,0,0.85)',
				rootFontColor: 'rgba(0,0,0,0.85)',
				borderColor: '#E3E6E8',
				selectedColor: '#E3E6E8',
				bgColor: '#F7F9FA'
			}
			break
		}
		case 'httpclient':
		case 'rest':
		case 'mvc':
		case 'rpc':
		case 'rpc2jvm':
			config = {
				basicColor: '#2F54EB',
				fontColor: '#2F54EB',
				rootFontColor: '#2F54EB',
				borderColor: '#2F54EB',
				selectedColor: '#2F54EB',
				bgColor: '#F3F6FD'
			}
			break
		case 'db':
			config = {
				basicColor: '#52C41A',
				fontColor: '#52C41A',
				rootFontColor: '#52C41A',
				borderColor: '#52C41A',
				selectedColor: '#52C41A',
				bgColor: '#F4FCEB'
			}
			break
		case 'msgPub':
		case 'msgSub':
		case 'zqmsgSend':
		case 'zqmsgRecv':
		case 'antqPub':
		case 'antqSub':
			config = {
				basicColor: '#FA8C16',
				fontColor: '#FA8C16',
				rootFontColor: '#FA8C16',
				borderColor: '#FA8C16',
				selectedColor: '#FA8C16',
				bgColor: '#FCF4E3'
			}
			break
		case 'zdalTair':
		case 'zdalOcs':
		case 'zdalOss':
		default:
			break
	}
	return config
}
