<template>
    <component :is="render" />
</template>
  
<script lang="jsx" setup>
import { DetailInfo, Upload, Button } from '@amix/components'
import { nextTick } from 'vue';
import './style/index.less'
const _this = getCurrentInstance().proxy;
const props = defineProps({
    objectId: String,
    objectType: String,
    readOnly: Boolean
})

const uploadContainer = ref(null)
const btnContainer = ref(null)
const objectIdRef = ref(props.objectId)
const uploadRef = ref(null)
let modal;
const infoFormReady = (voInfo) => {
    _this.info = voInfo;
    voInfo.setItemOnChange('objectId', (value) => {
        objectIdRef.value = value;
        if (!value) {
            btnContainer.value.style.display = 'inline-block';
            uploadContainer.value.style.display = 'none';
        }
    })
    voInfo.setItemOnChange('intro', (value) => {
        if (!value) {
            btnContainer.value.style.display = 'inline-block';
            uploadContainer.value.style.display = 'none';
        }
    })
}
const beforeUpload = () => {
    const data = _this.info.getData();
    if (data.objectId && data.intro) {
        uploadContainer.value.style.display = 'inline-block';
        btnContainer.value.style.display = 'none';
        nextTick(() => {
            const target = uploadContainer.value.querySelector('button')
            target && target.children[0].click()
            uploadRef.value.setAction(`/file/opr/uploadAndUpdateSimpleFile/${objectIdRef.value}/${props.objectType}/null`)
        })
    } else {
        _this.info.validateItem('objectId')
        _this.info.validateItem('intro')
        btnContainer.value.style.display = 'inline-block';
        uploadContainer.value.style.display = 'none';
    }
}
const uploadChange = (status, ret) => {
    if (status === 'done') {
        _this.$Message.success(`上传成功！`)
      modal.close()
        _this.volist.refresh();
    }
    if(status==='error'){
        _this.$Message.error('上传失败')
    }
}
const add = () => {
  modal = _this.$openModal(
        <div class="bizDoclist-container">
            <DetailInfo 
                dataFormId='common-BizFileInfo'
                params={{ objectId: null, objectType: props.objectType }}
                formReady={infoFormReady}
            />
            <div style={{position: 'absolute', bottom: '17px', right: '42px'}} onClick={beforeUpload}>
                <span ref={uploadContainer} style={{display: 'none'}}>
                        <Upload 
                            ref={uploadRef}
                            classType='primary'
                            name='上传'
                            action={`/file/opr/uploadAndUpdateSimpleFile/${objectIdRef.value}/${props.objectType}/null`}
                            contextPath='config'
                            onChange={uploadChange}
                        />
                    </span>
                    <span ref={btnContainer} style={{display: 'block'}}>
                        <Button type={'primary'}>上传</Button>
                    </span>
            </div>   
               
        </div>
        , {
            defaultButton: true,
            title: '新增文件',
            onCancel: () => {
                btnContainer.value.style.display = 'inline-block';
                uploadContainer.value.style.display = 'none';
            },
            onOk: (modal) => {
                btnContainer.value.style.display = 'inline-block';
                uploadContainer.value.style.display = 'none';
                modal.close()
            }
        }
    )
}
const recordChange = (status, ret) => {
    if (status === 'done') {
        _this.$Message.success(`上传成功！`)
        _this.volist.refresh()
    }
    if(status==='error'){
        _this.$Message.error(ret.error.message)
    }
}
const formReady = (volist) => {
    _this.volist = volist;
    if(!props.readOnly){
        _this.volist.addButton({
            name: '新增',
            type: 'primary',
            onClick: add
        })
    //     _this.volist.addTemplate([
    //     <Upload
    //         classType={'primary'}
    //         name={'上传'}
    //         action={`/file/opr/uploadAndUpdateSimpleFile/${props.objectId}/${props.objectType}/null`}
    //         onChange={upload}
    //         contextPath={'config'}
    //     />
    // ])
    }
    _this.volist.setColumnTemplate('name', (text, record) => {
        return (<a onClick={() => eyePreviewFile(record)}>{text}</a>)
    })
    _this.volist.setColumnTemplate('operation', (text, record) => {
        return (<div>
            <a onClick={() => { _this.$rest.download(`/common/FileOperateController/downloadFileByFileId/${record.fileId}`, 'get', undefined, undefined, undefined, 'config') }}>下载</a>
            &nbsp;&nbsp;&nbsp;&nbsp;
            {!props.readOnly&&<a onClick={() => deleteFile(record)}>删除&nbsp;&nbsp;&nbsp;&nbsp;</a>}
        </div>)
    })
}
const upload = (status, ret) => {
    if(status==='uploading'){
    _this.$openLoading('上传中。。。')
    }
    if (status === 'done') {
        _this.$Message.success(`上传成功！`)
        _this.volist.refresh()
        _this.$closeLoading()
    }
    if(status==='error'){
        _this.$Message.error(ret.error.message)
    }
}
const eyePreviewFile = (record) => {
    _this.$previewDocument({fileId:record.fileId,fileName:record.name})

    // const fileUrl = _this.$rest.getRequestURL(`/common/FileOperateController/showFile/${record.fileId}`, true, 'config')
    // _this.$flexTabs.open(`在线查看-${record.name}`, 'ShowCase/Office/PDFViewerCase', { url: fileUrl })
}

const deleteFile = (record) => {
    _this.$Modal.confirm({
        title: '提示',
        content: '确认删除吗',
        onOk: () => {
            _this.$rest.get(`/file/manager/deleteFileDTOByFileId/${record.fileId}`, undefined, undefined, 'config').then(res => {
                if (res.code = '00000000') {
                    _this.volist.refresh()
                    _this.$Message.success("删除成功！");
                } else {
                    _this.$Message.error(res.msg || "删除失败！");
                }

            }).catch(e => {
                _this.$Message.error(e.message || "删除失败！");

            })

        },
    });

}

const render = () => {
    return (
        <DataTable
            dataFormId={'common-BizFileList'}
            contextPath={'config'}
            params={{ objectId: props.objectId, objectType: props.objectType }}
            formReady={formReady}

        />
    )
}

</script>
<style lang="less">

</style>