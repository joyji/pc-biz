<template>
    <component :is="render" />
</template>
  
<script lang="jsx" setup>
import { Upload } from '@amix/components'
const _this = getCurrentInstance().proxy;
const props = defineProps({
    objectId: String,
    objectType: String,
    readOnly: Boolean
})
const formReady = (volist) => {
    _this.volist = volist;
    if(!props.readOnly){
        _this.volist.addTemplate([
        <Upload
            classType={'primary'}
            name={'上传'}
            action={`/file/opr/uploadAndUpdateSimpleFile/${props.objectId}/${props.objectType}/null`}
            onChange={upload}
            multiple={true}
            contextPath={'config'}
        />
    ])
    }
    _this.volist.setColumnTemplate('name', (text, record) => {
        return (<a onClick={() => eyePreviewFile(record)}>{text}</a>)
    })
    _this.volist.setColumnTemplate('operation', (text, record) => {
        return (<div>
            <a onClick={() => { _this.$rest.download(`/common/FileOperateController/downloadFileByFileId/${record.fileId}`, 'get', undefined, undefined, undefined, 'config') }}>下载</a>
            &nbsp;
            {!props.readOnly&&record.updatedBy==_this.$cache.getUser().id&&<a onClick={() => deleteFile(record)}>删除</a>}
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
            dataFormId={'common-SimpleFileList'}
            contextPath={'config'}
            params={{ objectId: props.objectId, objectType: props.objectType }}
            formReady={formReady}

        />
    )
}

</script>
<style lang="less"></style>