<template>
  <component :is='render'></component>
</template>
<script setup lang='jsx'>
import {Button} from 'ant-design-vue'
import {colorFuncs, objectFuncs,cache} from "@amix/tools"
import {btnMap, DownLoadType, ExportType, ImportType, typeMap, UploadType} from './btnType'
import BtnConfig from './BtnConfig'
import {Download, Icon, Upload} from '../components';
import {getButtonPermissions} from '../../utils/permissions';
import {h} from 'vue';
import { debounce } from 'lodash-es'; 
import {getAuditConfig} from '../rest'

const COMPONENT_NAME = 'RoButton'
defineOptions({
  name: COMPONENT_NAME,
})

const { filterProps } = objectFuncs;
const { layoutSize, _prefix, buttonPermissionType } = inject('GLOBAL_CONFIG', {})

const props = defineProps({
  //用于设置按钮的自定义类名
  className: {
    type: String,
    default: ''
  },
  class: {
    type: String,
    default: ''
  },
  //按钮类型
  type:{
   type:String,
  } , // type 不要添加默认值
  dataformId:{
    type: String
  },
  //数据表单操作类型
  dataformOpeType: {
    type:String
  },
  //按钮链接地址
  url: {
    type: String
  },
  //按钮图标
  icon: {
    type: [String, Object]
  },
  // ready: {
  //   type:Function
  // },
  //是否为表格按钮
  tableBtn: {
    type:Boolean
  },
  //按钮标题
  title: {
    type:String
  },
  //按钮所属的类别
  group: {
    type: String,
    default: 'custom'
  },
  //按钮加载状态
  loading: {
    type: Boolean,
    default: false
  },
  //是否禁用按钮
  disabled: {
    type: Boolean,
    default: false
  },
  //是否为危险按钮
  danger: {
    type: Boolean,
    default: false
  },
  //是否显示按钮
  show: {
    type: Boolean,
    default: true
  },
  onClick: {
    type: Function,
    default: () => {
      return () => {}
    }
  },
  // 为风险探测弹窗修改按钮文字所加属性
  children: {
    type: String,
  },
  name:{
    type:String
  },
  permissionCode:{
    type:String
  }
})

const attrs = useAttrs()
const _this = getCurrentInstance().proxy
const state = reactive({
  loading: props.loading,
  disabled: props.disabled,
  danger: props.danger || props.group === 'delete',
  show: props.show,
  children: null
})

const permissions = inject('permissions', [])
onMounted(() => {
})
onBeforeUnmount(() => {
  Object.keys(state).map(i=>{
    state[i] = null;
  })
})
watch(() => [props.loading, props.disabled, props.danger, props.show], ([nloading, ndisabled, ndanger, nshow], [oloading, odisabled, odanger, oshow]) => {
    state.loading = nloading
    state.disabled = ndisabled
    state.danger = ndanger
    state.show = nshow
})
const setLoading = (loading) => {
  state.loading = loading
}
const setDisabled = (disabled) => {
  state.disabled = disabled
}
const setChildren = (children) => {
  state.children = children;
}
const BtnClick = debounce((e) => {
  // 点击行为审计
  const data = {
        behaviorName: e.target.innerText,
        pageRoute: window.location.hash?.split('?')[0].substr(2),
        behaviorClass: 'Click',
        behaviorContentClass: 'Button'
    };
    // 未登录不发送请求
    let userInfo=cache.getUser();
    if (userInfo && JSON.stringify(userInfo) != '{}') {
        getAuditConfig(data)
    }
  props.onClick(e, {
    setLoading,
    setDisabled
  })
}, 1000,{leading:true,trailing:false})

const renderChildren = (group) => {
  let IconElement = props.icon ? (typeof props.icon === 'object' ? h(props.icon) : <Icon type={props.icon || btnMap[group][0]} />) : null
  return props.tableBtn ?
      <>
        {!state.loading ? (group === 'custom' && !props.icon ? null : IconElement) : null}
      </> :
    <>
      {!state.loading ? (group === 'custom' && !props.icon ? null : IconElement) : null}
      {_this.$slots?.default ? (state.children || _this.$slots?.default()) : btnMap[group][1]}
    </>
}
const getButtonType=()=>{
  let type = BtnConfig.default;

  if(props.name){
    BtnConfig.buttonType.forEach(item=>{
    if(item.buttons.some(button=>props.name.includes(button))){
      type = item.type
    }
  })
  }

  return type
}
const renderBtn = (group) => {
  const temp  = ['icon', 'selectbind', 'onClick', 'loading', 'disabled', 'dataformOpeType',
  'dataformId', 'url', 'selectBind', 'tableBtn', 'title', 'group', 'class', 'className']
  if(!props.children) temp.push('children');
  const btnProps = {
    ...attrs,
    ...filterProps(props, temp),
    danger: state.danger,
    disabled: state.disabled,
    loading: state.loading,
    type: props.type!==undefined?props.type:getButtonType()
  }
  const classname = `ro-button-${btnProps.type} ro-button-${layoutSize} ${props.className} ${props.class} ${props.tableBtn ? 'table-btn' : ''}`
  const styles = {...attrs.style};
  const isShow = state.show && styles.display !== 'none';
  switch (group) {
    case UploadType:
    case ImportType:
      return <Upload {...btnProps} name={props.name || btnMap[group][1]} v-show={isShow}/>
    case DownLoadType:
    case ExportType:
      return <Download {...btnProps} name={props.name || btnMap[group][1]} v-show={isShow}/>
    default:
      if(props.title){
        return <Tooltip title={props.title} >
          <Button
            v-show={isShow}
            {...btnProps}
            style={styles}
            class={classname}
            onClick={BtnClick}
          >
            {renderChildren(group)}
          </Button>
        </Tooltip>
      }
      return <Button
        v-show={isShow}
        {...btnProps}
        style={styles}
        class={classname}
        onClick={BtnClick}
      >
        {renderChildren(group)}
      </Button>
  }
}

const setState = (obj) => {
  Object.keys(obj).map(key => {
    state[key] = obj[key]
  })
}

const render = () => {
  const permission = getButtonPermissions(permissions.value, props.permissionCode);
  if (!permission) return
  if (props.tableBtn) {
    return (
      <Tooltip title={props.title}>
        {renderBtn(props.group)}
      </Tooltip>
    )
  }
  return (
    <>
      {renderBtn(props.group)}
    </>
  )
}

defineExpose({setLoading, setDisabled, setChildren, setState})
</script>

<style lang='less'>
@import url('./style/index.less');
</style>
