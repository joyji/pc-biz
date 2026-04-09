<template>
    <component :is="renderTag"></component>
</template>
<script setup lang="jsx">
import { Tag } from 'ant-design-vue';
import {objectFuncs} from "@amix/tools";
import { getMainColor } from '../../utils/color';
const {filterProps } = objectFuncs;
const _this = getCurrentInstance().proxy;

const COMPONENT_NAME = 'RoTag'
defineOptions({
  name: COMPONENT_NAME
})
const { _prefix } = inject('GLOBAL_CONFIG', {})
const props = defineProps({
	//尺寸
    size: {
        type: String,
        default: 'small'
    },
	//tag整体颜色
    color: {
		type:String
	},
	//形状
    shape: {
        type: String,
        default: 'default'
    },
	//是否禁用
    disabled: {
		type:Boolean
	},
	//关闭时的回调
    onClose: {
		type:Function
	}
})

const tagInst = ref(null)
const handleMouseEnter = (color) => {
		if (color && color.toLowerCase() === 'maincolor') {
			const mainColor = getMainColor()
			const mainColorRgb = colorRgb(mainColor);
			tagInst.value.style.background = `rgba(${mainColorRgb}, 0.24)`;
		}
	}
const handleMouseLeave = (color) => {
		if (color && color.toLowerCase() === 'maincolor') {
			const mainColor = getMainColor()
			const mainColorRgb = colorRgb(mainColor);
			tagInst.value.style.background = `rgba(${mainColorRgb}, 0.09)`;
		}
	}
const onClose = (e) => {
		if (disabled) {
			e.preventDefault();
			return;
		}
		onClose && onClose();
	};
	const colorRgb = (col) => {
		// 16进制颜色值的正则
		const reg = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/;
		// 把颜色值变成小写
		let color = col.toLowerCase().trim();
		if (reg.test(color)) {
			// 如果只有三位的值，需变成六位，如：#fff => #ffffff
			if (color.length === 4) {
				let colorNew = '#';
				for (let i = 1; i < 4; i += 1) {
					colorNew += color.slice(i, i + 1).concat(color.slice(i, i + 1));
				}
				color = colorNew;
			}
			// 处理六位的颜色值，转为RGB
			const colorChange = [];
			for (let i = 1; i < 7; i += 2) {
				colorChange.push(parseInt('0x' + color.slice(i, i + 2)));
			}
			return colorChange.join(',');
		} else {
			const reg1 = RegExp(/rgb/);
			if(reg1.test(color)){
				color = color.replace('rgb(','').replace(')','');
			}
			return color;
		}
	};
const customStyle = (color) => {
		let style;
		switch (color) {
		case 'blue':
			style = {
				background: 'rgba(51, 127, 255, 0.09)',
				color: '#337FFF'
			};
			break;
		case 'green':
			style = {
				background: 'rgba(15, 189, 160, 0.09)',
				color: '#0FBDA0'
			};
			break;
		case 'yellow':
			style = {
				background: 'rgba(255, 153, 0, 0.09)',
				color: '#FF9900'
			};
			break;
		case 'red':
			style = {
				background: 'rgba(245, 61, 61, 0.09)',
				color: '#F53D3D'
			};
			break;
		case 'gray':
			style = {
				background: 'rgba(201, 201, 201, 0.09)',
				color: 'rgba(0, 0, 0, 0.45)'
			};
			break;
		case 'cyan':
			style = {
				background: 'rgba(19, 190, 222, 0.09)',
				color: '#13BEDE'
			};
			break;
		case 'lime':
			style = {
				background: 'rgba(161, 217, 16, 0.09)',
				color: '#A1D910'
			};
			break;
		case 'gold':
			style = {
				background: 'rgba(235, 204, 9, 0.09)',
				color: '#EBCC09'
			};
			break;
		case 'orange':
			style = {
				background: 'rgba(235, 204, 9, 0.09)',
				color: '#FAB914'
			};
			break;
		case 'magenta':
			style = {
				background: 'rgba(235, 46, 149, 0.09)',
				color: '#EB2E95'
			};
			break;
		case 'volcano':
			style = {
				background: 'rgba(209, 46, 46, 0.09)',
				color: '#D12E2E'
			};
			break;
		case 'purple':
			style = {
				background: 'rgba(114, 46, 209, 0.09)',
				color: '#722ED1'
			};
			break;
		case 'pink':
			style = {
				background: 'rgba(232, 49, 223, 0.03)',
				color: '#E831DF'
			};
			break;
		case 'galapagos':
			style = {
				background: 'rgba(14, 102, 80, 0.09)',
				color: '#0E6650'
			};
			break;
		case 'porcelain':
			style = {
				background: 'rgba(0, 153, 153, 0.09)',
				color: '#009999'
			};
			break;
		case 'horse':
			style = {
				background: 'rgba(64, 168, 255, 0.09)',
				color: '#40A8FF'
			};
			break;
		case 'bluesteel':
			style = {
				background: 'rgba(41, 128, 185, 0.09)',
				color: '#2980B9'
			};
			break;
		case 'rouge':
			style = {
				background: 'rgba(255, 45, 81, 0.09)',
				color: '#FF2D51'
			};
			break;
		case 'vermillion':
			style = {
				background: 'rgba(255, 102, 0, 0.09)',
				color: '#FF6600'
			};
			break;
		case 'maincolor':
			const mainColor = getMainColor()
			const mainColorRgb = colorRgb(mainColor);
			style = {
				background: `rgba(${mainColorRgb}, 0.09)`,
			};
			break;
		default:
			style = {
				background: `rgba(${colorRgb(color)}, 0.09)`,
				color: `rgb(${colorRgb(color)})`
			};
		}
		return style;
	};

const renderTag = () => {
    const children = _this.$slots.default()
		let colorLessClassName = '';
		let disableClassName = '';
		if (!props.color) {
			colorLessClassName = `${_prefix}-tag-colorless`;
		} else if (props.color.toLowerCase() === 'maincolor') {
			colorLessClassName = `${_prefix}-tag-maincolor`;
		}
		if (props.disabled) {
			disableClassName = `${_prefix}-tag-disabled`;
		}
		return <div class={`${_prefix}-tag-container`}
			onMouseenter={() => handleMouseEnter(props.color)}
			onMouseleave={() => handleMouseLeave(props.color)}
		>
			<Tag
				{...filterProps(props, ['shape', 'size', 'disabled'])}
				class={`
					${_prefix}-tag-custom
					${_prefix}-tag-${props.shape}
					${_prefix}-tag-${props.size}
					${colorLessClassName}
					${disableClassName}
				`}
				onClose={onClose}
				style={props.color && customStyle(props.color.toLowerCase())}
				ref={tagInst}
			>
				{children}
			</Tag>
		</div>;
}
</script>
<style lang="less">
@import url('./style/index.less');
</style>
