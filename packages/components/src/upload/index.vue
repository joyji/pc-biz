<template>
  <component :is="_renderUpload" />
</template>
<script setup lang="jsx">
import { Progress, Upload } from 'ant-design-vue'
import { Button, Icon, Notify, Modal } from '../index'
import { cache } from "@amix/tools"
import axios from 'axios'
import { watch } from 'vue'
import { get } from '../rest'
import { getComponentLangData } from '../../utils/lang'
import { getButtonPermissions } from '../../utils/permissions'

const COMPONENT_NAME = 'RoUpload'
defineOptions({
  name: COMPONENT_NAME
})
const { _prefix } = inject('GLOBAL_CONFIG', {})
const _this = getCurrentInstance().proxy
const attrs = useAttrs()
const props = defineProps({
  //上传图标
  type: {
    type: String,
    default: ''//Icon-Btn-Upload-4
  },
  //是否展示 uploadList, 可设为一个对象
  showUploadList: {
    type: Boolean,
    default: false
  },
  //按钮类型
  classType: {
    type: String,
    default: 'secondary'
  },
  //已经上传的文件列表（受控）
  fileList: {
    type: Array,
    default: () => []
  },
  //上传状态
  status: {
    type:Boolean
  },
  //上传的地址
  action: {
    type:String
  },
  //是否禁用
  disabled: {
    type:Boolean,
    default: false
  },
  //值改变时的回调函数
  onChange: {
    type:Function
  },
  //按钮标题
  name: {
    type:String
  },
  //上传按钮样式类型
  buttonType: {
    type:String
  },
  //上传列表的内建样式，支持三种基本样式 text, picture 和 picture-card
  listType: {
    type:String
  },
  //上传文件之前的钩子
  beforeUpload: {
    type:Function
  },
  //能够上传的最大文件数
  number: {
    type:Number
  },
  //接受上传的文件类型
  // 文件格式限制：
  // 文件：word/pdf/excel/ppt
  // 图片：png/jpg/JPEG/GIF
  // 压缩包：zip/7z/rar
  // 视频：AVI/MP4/MKV/MOV/WMV/FLV
  // 音频：CD/WAVE/AIFF/MPEG/MP3
  customDocumentSuffix: {
    type:[String,Array],
  },
  //上传组件加载时的回调函数
  didMount: {
    type:Function
  },
  //最大上传文件数量
  fileListNumber: {
    type:Number
  },
  //移除文件时的回调
  handleManualRemove: {
    type:Function
  },
  //点击事件
  onClick: {
    type:Function
  },
  //样式
  style: {
    type: Object
  },
  contextPath:{
    type:String
  },
  //自定义预览事件（如图片预览或文件下载，在业务代码中自定义实现）
  handlePreviewEvent:{
    type:Function
  },
  openFileDialogOnClick:{
    type:Boolean,
    default:true
  },
  permissionCode:{
    type:String,
  },
  //是否展示上传进度条
  showProgress:{
    type:Boolean,
    default:false
  },
  data:{
      type:Object,
  },
  onRemove:{
    type:Function
  },
  multiple:{
    type:Boolean
  }
})

const state = reactive({
  fileList: props.fileList,
  previewVisible: false,
  previewImage: '',
  status: props.status,
  disabled: props.disabled,
  action: props.action,
  percent: 0,
  openFileDialogOnClick:props.openFileDialogOnClick
})

onBeforeMount(() => {
  props.didMount && props.didMount({ setLoading, setDisabled, getInstance ,setOpenFileDialogOnClick})
  if(props.customDocumentSuffix){
    state.customDocumentSuffix = props.customDocumentSuffix
  }else if(_this.$cache.getItem('customDocumentSuffix')){
    state.customDocumentSuffix = _this.$cache.getItem('customDocumentSuffix').split(',')
  }
})
watch(
  () => props.action,
  (newAction, oldAction) => {
    if (newAction && newAction !== oldAction) {
      state.action = newAction
    }
  }
)
watch(() => props.disabled, (newDisabled, oldDisabled) => {
  //  根据父组件传的新disable值更新state值
      state.disabled = newDisabled
  })
const setLoading = (status) => {
  state.status = status
}
const setDisabled = (status) => {
  state.disabled = status
}
const setOpenFileDialogOnClick = (status) =>{
  state.openFileDialogOnClick = status;
}
const getInstance = () => {
  return _this
}

const handleChange = (info) => {
  // 保留和过滤，保持文件列表中的文件数固定
  const fileList = props.fileListNumber ? info.fileList.slice(0 - Number(props.fileListNumber)) : info.fileList
  state.fileList = fileList.filter(it=>it.status!='error');
  if (info.file.status === 'uploading') {
    props.onChange && props.onChange('uploading', info.file, { setLoading ,fileList})
  }
  if (info.file.status === 'done') {
    props.onChange && props.onChange('done', info.file, { setLoading, fileList })
    if (!props.showUploadList) {
      state.fileList = []
    }
  } else if (info.file.status === 'error') {
    props.onChange && props.onChange('error', { ...info.file, response: info.file.error }, { setLoading })
    if (!props.showUploadList) {
      state.fileList = []
    }
  }
  if (info.file.status === 'removed') {
    props.onChange && props.onChange('removed', info.file, { setLoading ,fileList})
    if (!props.showUploadList) {
      state.fileList = []
    }
  }
  state.fileList = [...state.fileList];
}

const uploadList = (prefix, fileList, num) => {
  return (
    fileList.length > num
      ? null
      : <div class={`${prefix}-picture-card`}>
        <Icon type="Icon-Card-Fold" />
      </div>
  )
}

const handlePreview = (file) => {
  debugger
  state.previewImage = file.url || file.thumbUrl
  state.previewVisible = true
}

//处理自定义的文件预览
const handlePreviewFile=(file)=>{
  if(props.handlePreviewEvent){
    props.handlePreviewEvent(file);
  }
}

const handleCancel = () => state.previewVisible = false

const beforeUpload = (file, fileList) => {
  const documentSuffix = !state.customDocumentSuffix ? [] : state.customDocumentSuffix
  const fileSize = file.size
  return new Promise((resolve, reject) => {
    get("/file/limit/size",undefined,undefined,'config').then((result) => {      
      if (fileSize > result.fileSize) {
        file.status='error';
        _this.$Message.error(result.message)
        reject(new Error(result.message))
      }
      if (documentSuffix && documentSuffix.length > 0 && !documentSuffix.includes((/\.[^.]+$/.exec(file.name.toLowerCase()))[0])) {
        file.status='error';
        _this.$Message.error('仅支持上传'+documentSuffix.toString().replace(/\./g,"")+'文件');
        reject(new Error(getComponentLangData().uploadedFileFormatSpecification))       
      }
      if (props.beforeUpload) {
        if (typeof props.beforeUpload === 'function') {
          resolve(props.beforeUpload(file, fileList, { setLoading }))
        }
        resolve(props.beforeUpload)
      }
      resolve(true)
    })
  })
}

const filterProps = (props, fields) => {
  const temp = {}
  Object.keys(props).forEach((p) => {
    if (!fields.includes(p)) {
      temp[p] = props[p]
    }
  })
  return temp
}

const onClick = () => {
  props.onClick && props.onClick();
}

const _renderUpload = () => {
  let tempAction = state.action
  if (typeof state.action === 'function') {
    tempAction = state.action()
  }
  tempAction = _this.$rest.getRequestURL(tempAction,false,props.contextPath)
  const documentSuffix = !state.customDocumentSuffix ? [] : state.customDocumentSuffix
  const newProps = {
    ...filterProps(props, ['disabled', 'renderType', 'onChange']), // 此处需要过滤掉disable属性
    beforeUpload,
    action: `${tempAction}`,
    withCredentials: true,
    showUploadList: props.showUploadList,
    headers: {
      'X-SESSION-TOKEN': cache.getSessionId()
    },
    accept: (documentSuffix || []).join(','),
    multiple:props.multiple||(props.fileListNumber>1?true:false),
    // onChange: (info) => {
    //   if (info.file.status !== 'uploading') {
    //     props.onChange && props.onChange('uploading', info.file, { setLoading });
    //   }
    //   if (info.file.status === 'done') {
    //     props.onChange && props.onChange('done', info.file, { setLoading });
    //   } else if (info.file.status === 'error') {
    //     props.onChange && props.onChange('error', info.file, { setLoading });
    //   }
    //   if (info.file.status === 'removed') {
    //     props.handleManualRemove && props.handleManualRemove(info.file);
    //     !props.showUploadList && (state.fileList = [])
    //   }
    // },
    customRequest: ({ action,
      data,
      file,
      filename,
      headers,
      onError,
      onProgress,
      onSuccess,
      withCredentials, }) => {
      const formData = new FormData();
      if (data) {
        Object.keys(data).forEach(key => {
          formData.append(key, data[key]);
        });
      }
      formData.append(filename, file);
      axios
        .post(action, formData, {
          withCredentials,
          headers,
          onUploadProgress: ({ total, loaded }) => {
            props.onChange && props.onChange('uploading', file, { setLoading });
            const percents = Math.round((loaded / total) * 100).toFixed(2)
            state.percent = percents
            onProgress({ percent: percents }, file);
          },
        })
        .then(data => {
          //:true,标记是接口请求触发的onChange
          // props.onChange && props.onChange('done', file, { setLoading, fileList: { ...file, response:data,triggerCommit:true} });
          onSuccess(data.data, file);
          _this.$emit('Success', data.data)
        })
        .catch(error => {
          // props.onChange && props.onChange('error', file, { setLoading });
          state.percent = 0
          onError(error?.response?.data)
        });

    }
  }
  if(props.permissionCode){
    if(!getButtonPermissions([],props.permissionCode)){
      return null;
    }
  }
  if (props.listType === 'picture-card') {
    return (
      <div>
        <Upload
          {...newProps}
          showUploadList={props.showUploadList}
          disabled={state.disabled || state.status}
          fileList={state.fileList}
          prefixCls={`${_prefix}`}
          class={'flex-span'}
          preview={handlePreview}
          onChange={handleChange}
          openFileDialogOnClick={state.openFileDialogOnClick}
        >
          {uploadList(_prefix, state.fileList, props.number - 1)}
        </Upload>
        <Modal open={state.previewVisible} footer={null} onCancel={handleCancel}>
          <img alt="example" style={{ width: '100%' }} src={state.previewImage} />
        </Modal>
      </div>
    );
  }
  // status 控制上传组件的loading状态
  // disabled 控制上传组件的禁用状态
  // 以上两种状态都会使得上传组件无法点击
  if (props.buttonType === 'a') {
    return (
      // <Spin size="small"  spinning={!((Number(state.percent) === 0 || Number(state.percent) === 100))}>
      <span style={{ display: 'inline-block' }} onClick={e => e.stopPropagation()}>
        <Upload {...newProps} name='file' disabled={state.status || state.disabled} onChange={handleChange} fileList={state.fileList} openFileDialogOnClick={state.openFileDialogOnClick}>
          <Button
            {...attrs}
            tableBtn
            title={props.name}
            icon={
              (state.percent > 1 && state.percent < 100)
                ?
                <Progress percent={state.percent} status="active" size="small" type="circle" width={'18px'} showInfo={false} />
                :
                state.percent <= 1 && state.percent > 0 ?
                  <Spin size="small" spinning={true} />
                  :
                  state.status ? 'loading' : props.type
            }
            type={props.classType}
            disabled={state.disabled}
            class={state.status ? 'anticon-spin' : ''}
            onClick={onClick}
          />
        </Upload>
      </span>
      // </Spin>
    );
  }
  if (props.buttonType === 'b') {
    return (
      <>
        {
          state.percent > 0 && state.percent < 100 ?
            <Progress percent={state.percent} status="active" size="small" type="circle" width={'22px'} showInfo={false} />
            :
            <span style={{ display: 'inline-block' }} onClick={e => e.stopPropagation()}>
              <Upload {...newProps} name='file' disabled={state.status || state.disabled} onChange={handleChange} fileList={state.fileList} openFileDialogOnClick={state.openFileDialogOnClick}>
                <Button
                  {...attrs}
                  tableBtn
                  title={props.name}
                  icon={state.status ? 'loading' : props.type}
                  type={props.classType}
                  disabled={state.disabled}
                  class={state.status ? 'anticon-spin' : ''}
                  onClick={onClick}
                />
              </Upload>
            </span>
        }
      </>
    );
  }
  return (
    <span style={{ display: 'inline-block' }} onClick={e => e.stopPropagation()}>
      <Upload {...newProps} name='file' disabled={state.status || state.disabled} onChange={handleChange}  onPreview={handlePreviewFile} fileList={state.fileList} openFileDialogOnClick={state.openFileDialogOnClick}>
        <Button {...attrs} type={props.classType} loading={state.status} disabled={state.status || state.disabled} icon={state.status ? '' : props.type}>
          {props.name}
        </Button>
        {(Number(state.percent) === 0 || Number(state.percent) === 100) || !props.showProgress ? null : <Progress percent={state.percent} status="active" size="small" />}
      </Upload>
    </span>
  )
}
defineExpose({
  setAction(action) {
    state.action = action
  }
})
</script>
<style lang="less">
@import url('./style/index.less');
</style>
