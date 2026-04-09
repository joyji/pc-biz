export const basicColor = '#11B2FF'
export const basicColorSystem = [
	'#11B2FF',
	'#3DCACB',
	'#59D17C',
	'#FFBE09',
	'#FD6576',
	'#DB67EF',
	'#7C8FF4'
]
export const pieColorSystem1 = [
	'#11B2FF',
	'#3DCACB',
	'#59D17C',
	'#41C1FF',
	'#64d5d5',
	'#7ada96',
	'#70d1ff',
	'#8bdfe0',
	'#9be3b0',
	'#a0e0ff',
	'#b1eaea',
	'#bdebcd'
]

export const pieColorSystem2 = [
	'#FFBE09',
	'#FD6576',
	'#DB67EF',
	'#7C8FF4',
	'#FFCB3A',
	'#FD8491',
	'#E285F2',
	'#96A5F6'
]

export const alarmColorSystem = ['#00AAFF', '#42C1FF', '#FFBE09', '#FD6576']

export function getPieColors(legendLength) {
	if (legendLength <= 3) {
		return pieColorSystem1.slice(0, legendLength)
	} else if (legendLength > 3 && legendLength <= 8) {
		return pieColorSystem1.slice(0, legendLength - 2).concat(pieColorSystem2.slice(0, 2))
	} else if (legendLength > 8 && legendLength <= 10) {
		return pieColorSystem1.slice(0, 6).concat(pieColorSystem2.slice(0, legendLength - 6))
	} else if (legendLength > 10 && legendLength <= 13) {
		return pieColorSystem1.slice(0, 9).concat(pieColorSystem2.slice(0, legendLength - 9))
	} else if (legendLength > 13) {
		return pieColorSystem1.concat(pieColorSystem2.slice(0, legendLength - 13))
	}
}

export const dashboardColors = [
	'#11B2FF',
	'#59D17C',
	'#9A7CFF',
	'#5FB4DC',
	'#4E91FF',
	'#C2A77B',
	'#95D547',
	'#7197D5',
	'#80B9B9',
	'#9790C5'
]

// 默认Y轴水平分割线
export const splitLine = {
	show: true,
	lineStyle: {
		color: ['#DFE3E9'],
		type: 'dashed'
	}
}

export const title = {
	text: '',
	top: '0',
	left: '0',
	textStyle: {
		fontSize: 14,
		color: '$--color-text-regular'
	},
	padding: [0, 0, 16, 0]
}

export const tooltip = {
	trigger: 'axis',
	axisPointer: {
		type: 'line',
		lineStyle: {
			color: '#DFE3E9',
			type: 'dashed'
		}
	},
	backgroundColor: '#fff',
	textStyle: {
		color: '#333',
		fontSize: '13',
		fontWeight: 400
	},
	padding: [10, 20, 12, 16],
	extraCssText: 'box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);'
}

export const grid = {
	left: '30',
	right: '30',
	bottom: '10%',
	top: '40',
	containLabel: true
}

export const legend = {
	type: 'scroll',
	left: 'center',
	width: 'auto',
	orient: 'horizontal',
	show: true,
	padding: [5, 5],
	icon: 'circle',
	itemGap: 40,
	bottom: '6',
	itemWidth: 10,
	itemHeight: 10
}
export const pieLegend = {
	type: 'scroll',
	icon: 'circle',
	data: [],
	padding: [10, 80],
	width: 'auto',
	itemGap: 14,
	orient: 'vertical',
	left: '58%',
	top: 'center',
	itemWidth: 10,
	itemHeight: 10
}

export const xAxis = {
	show: true,
	name: '',
	nameLocation: 'end',
	nameTextStyle: {
		color: '#9097A5',
		align: 'left'
	},
	nameGap: -15,
	type: 'category',
	min: 'dataMin',
	max: 'dataMax',
	boundaryGap: true,
	axisLine: {
		lineStyle: {
			// X轴颜色
			color: '#EEF1F2'
		}
	},
	axisLabel: {
		// X轴文字颜色
		color: '#9097A5',
		showMinLabel: true,
		showMaxLabel: true,
		align: 'center',
		interval: 'auto',
		formatter: data => {
			if (!data) {
				return
			}
			if (data.includes(' ') && data.split(' ').length === 2) {
				const date = data.split(' ')
				return `${date[0] ? date[0] : ''}\n${date[1] ? date[1] : ''}`
			} else {
				return data
			}
		}
	},
	axisTick: {
		alignWithLabel: true
	}
}

export const yAxis = {
	// minInterval: 1,
	splitNumber: 5,
	splitLine,
	max,
	axisTick: {
		show: false
	},
	axisLabel: {
		color: '#9097A5'
	},
	axisLine: {
		show: false,
		lineStyle: {
			color: '#DCDFE6'
		}
	},
	nameTextStyle: {
		color: '#9097A5',
		align: 'left'
	},
	nameLocation: 'end'
}

export const lineSerie = {
	name: '',
	type: 'line',
	showSymbol: true,
	symbol: 'circle',
	symbolSize: 6,
	smooth: true,
	data: []
}
export const lineAreaSerie = {
	name: '',
	type: 'line',
	barWidth: '',
	yAxisIndex: 0,
	areaStyle: {
		opacity: 0.3
	},
	showSymbol: true,
	symbol: 'circle',
	symbolSize: 6,
	smooth: false,
	data: []
}

export const barSerie = {
	name: '',
	type: 'bar',
	// barWidth: '30%',
	yAxisIndex: 0,
	barGap: '20%',
	barCategoryGap: '40%',
	data: []
}

export const horizontalBarSerie = {
	name: '',
	type: 'bar',
	// barWidth: '40%',
	yAxisIndex: 0,
	stack: '总量',
	label: {
		show: false,
		position: 'inside'
	},
	barGap: '10%',
	barCategoryGap: '40%',
	data: []
}

export const pieSerie = {
	name: '',
	type: 'pie',
	center: ['40%', '50%'],
	radius: [0, '60%'],
	label: {
		formatter: '{d}%'
	},
	labelLine: {
		smooth: true
	},
	itemStyle: {
		borderColor: '#FFFFFF',
		borderWidth: 1
	},
	minAngle: 1,
	minShowLabelAngle: 1,
	data: []
}

export function max(value) {
	const intervalArr = [2, 3, 5, 10]
	const max = Math.ceil(value.max)
	const maxLength = max.toString().length
	const smallNumbers = intervalArr.map(item => {
		return Math.pow(10, maxLength - 2) * item * 5
	})
	const largerNumbers = intervalArr.map(item => {
		return Math.pow(10, maxLength - 1) * item * 5
	})
	return smallNumbers.concat(largerNumbers).find(item => item >= max)
}

export function getTimeInterval(format, xAxisData, dreamInterval) {
	// eslint-disable-next-line
	if (format === 'hh:mm' || format === 'mm:ss' || format === 'MM-DD hh:mm') {
		const interval10 = xAxisData.filter(item => Number(item.split(':')[1]) % 10 === 0).length
		// let interval6 = xAxisData.filter(item => Number(item.split(':')[1]) % 6 === 0).length
		const interval5 = xAxisData.filter(item => Number(item.split(':')[1]) % 5 === 0).length
		// let interval4 = xAxisData.filter(item => Number(item.split(':')[1]) % 4 === 0).length
		const interval2 = xAxisData.filter(item => Number(item.split(':')[1]) % 2 === 0).length
		const intervalArr = [
			{
				interval: 10,
				length: interval10
			},
			// {
			//   interval: 6,
			//   length: interval6
			// },
			{
				interval: 5,
				length: interval5
			},
			// {
			//   interval: 4,
			//   length: interval4
			// },
			{
				interval: 2,
				length: interval2
			}
		]
			.filter(item => {
				return Math.abs(item.length - dreamInterval) < 3
			})
			.sort((a, b) => {
				return b.length - a.length
			})
		if (intervalArr.length > 0) {
			const realInterval = intervalArr[0].interval
			return function interval(index, value) {
				return Number(value.split(':')[1]) % realInterval === 0
			}
		} else {
			return 'auto'
		}
	} else {
		return 'auto'
	}
}

export function getxAxisInterval(id, xAxisData, format) {
	if (format) {
		const div = document.getElementById(id)
		const width = div.offsetWidth
		if (width > 1200 && xAxisData.length > 15) {
			return getTimeInterval(format, xAxisData, 15)
		} else if (width > 900 && width < 1200 && xAxisData.length > 12) {
			return getTimeInterval(format, xAxisData, 12)
		} else if (width > 600 && width < 900 && xAxisData.length > 8) {
			return getTimeInterval(format, xAxisData, 8)
		} else if (width < 600 && xAxisData.length > 5) {
			return getTimeInterval(format, xAxisData, 5)
		} else {
			return 'auto'
		}
	} else {
		return 'auto'
	}
}

export function setXisLabelInterval(id, chart, option, xAxisFormat) {
	if (
		xAxisFormat &&
		option.xAxis &&
		option.xAxis.data &&
		option.xAxis.data.length > 0 &&
		xAxisFormat
	) {
		const interval = getxAxisInterval(id, option.xAxis.data, xAxisFormat)
		if (interval) {
			option.xAxis.axisLabel.interval = interval
		}
		chart.setOption(option)
	}
}


export default {
	basicColor,
	basicColorSystem,
	pieColorSystem1,
	pieColorSystem2,
	alarmColorSystem,
	getPieColors,
	dashboardColors,
	splitLine,
	title,
	tooltip,
	grid,
	legend,
	pieLegend,
	xAxis,
	yAxis,
	lineSerie,
	lineAreaSerie,
	barSerie,
	horizontalBarSerie,
	pieSerie,
	max,
	getTimeInterval,
	getxAxisInterval,
	setXisLabelInterval
}
