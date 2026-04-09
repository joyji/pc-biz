<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
 
import {getComponentLangData} from "../../utils/lang";
const { _prefix } = inject('GLOBAL_CONFIG', {})

const  _this  = getCurrentInstance().proxy;
const props = defineProps({
  // 按钮绝对定位
  buttonFixed: {
    type: Boolean,
    default: false
  },
  // 默认保存按钮
  defaultButton: {
    type: Boolean,
    default: false
  },
  // 按钮
  buttons: {
    type: Array,
    default: []
  },
  onSave: {
    type: Function
  },
	//按钮组面板距离顶部的偏移量
	buttonOffsetTop: {
		type: Number,
		default: 0
	},
	//按钮组面板距离左部的偏移量
	buttonOffsetLeft: {
		type: Number,
		default: 0
	},
})

const state = reactive({})
const infoHeader = ref(null)


onMounted(() => {
})

// 根据props.buttonOffsetLeft计算头部区域宽度
const getButtonWidth = (buttonOffsetLeft) => {
  if (typeof buttonOffsetLeft === "string") {
    const tempOffset = parseFloat(buttonOffsetLeft.split("%")[0] || 0);
    return `calc(${100 - tempOffset - 3}% - 35px)`;
  }
  return `calc(100% - ${buttonOffsetLeft + 35}px)`;
};

// 判断按钮是否应该展示
const _checkShow = (item) => {
  if (typeof item?.props?.show === 'function') {
    return item.props.show({...props, ...state})
  } else if (typeof item?.props?.show === 'boolean') {
    return item.props.show
  }
  return true
}

// 判断按钮是否禁用
const _checkDisabled = (item) => {
  if (item?.props?.disabled) {
    return true
  } else if (item?.props.clickbind) {
    if (typeof item?.props?.clickbind === 'function') {
      return item.props.clickbind({...props, ...state})
    }
  } else {
    return false
  }
}

const render = () => {  
  if(props.defaultButton || props.buttons.length > 0 || _this.$slots?.buttons){
    return (
      <div
          ref={infoHeader}
          className={`${_prefix}-info-button`}
          style={{
            position: props.buttonFixed ? "absolute" : "relative",
            top: props.buttonFixed ? props.buttonOffsetTop : 0,
            zIndex: props.buttonFixed ? 2 : 0,
            left: props.buttonFixed ? props.buttonOffsetLeft : 0,
            width: props.buttonFixed ? getButtonWidth(props.buttonOffsetLeft) : "100%",
          }}
      >
      {
        props.defaultButton?
        <Button
            icon="Icon-Btn-Save-3"
            type="primary"
            onClick={() => props.onSave()}           
        >
          {getComponentLangData().save}
        </Button>:
        null
      }
        {          
          props.buttons.map((Item) =>
            <Item
                disabled={_checkDisabled(Item)}
                show={_checkShow(Item)} 
            />)       
        }
        {_this.$slots.buttons && _this.$slots.buttons()}
      </div>
  )
  }else{
    return null
  }
  
}
</script>

<style lang="less">
</style>
