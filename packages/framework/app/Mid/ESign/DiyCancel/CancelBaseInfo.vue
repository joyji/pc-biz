<template>
    <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Modal, rest, Message } from '@amix/components/src/index'
import DiyCancelApplyDocumentList from './DiyCancelApplyDocumentList';

let _this  = getCurrentInstance().proxy;
const props = defineProps(["data", 'param','readOnly'])

onMounted(() => {
})

const uploadRef = ref({});

const formReady = async (voInfo) => {
    _this.voInfo = voInfo;
  if (props.readOnly === true) {
    pageReadOnly();
  }
};

const dataReady = (voInfo) => {
    _this.voInfo = voInfo;
};

//点击附件，下载
const previewFile = (file) => {
    let fileId = file ? file.fileId : '';
    if (!fileId) {
        fileId = file && file.response && file.response.data ? file.response.data.fileId : '';
    }
    if (fileId) {
        rest.download(`/esign/downloadByFileId/${fileId}`, 'get', {});
    } else {
        _this.$Message.error('文件为空！')
    }
}

const handleSave = (callback) => {
    _this.voInfo.validate(error => {
        if (!error) {
            _this.voInfo.saveData((err, value) => {
                if (!err) {
                    // _this.voInfo.refresh();
                    if (callback) {
                        callback();
                    }
                }
            });
        }
    });
}


// 页面只读
const pageReadOnly = () => {
  _this.voInfo.setReadingMode('reasonType', true);
  _this.voInfo.setReadingMode('reasonDesc', true);
}

const render = () => {
    console.log('props.param.diyCancelApplyId',props.param.diyCancelApplyId);
    return (<div>
        <DetailInfo
            dataFormId="esign-DiyCancelBaseInfo"
            formReady={formReady}
            contextPath="mid"
            dataReady={dataReady}
            params={{ diyCancelApplyId: props.param.diyCancelApplyId }
            }
        />
        < DiyCancelApplyDocumentList
            taskKey={_this.param.workflowTask.taskDefKey}
            readOnly={props.readOnly}
            diyCancelApplyId={props.param.diyCancelApplyId}
        />
    </div>)
}
defineExpose({
    handleSave,

})
</script>

<style lang="less"></style>