<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"

import {nextTick} from "vue";

let _this = getCurrentInstance().proxy;
const props = defineProps(['param']);
const state = reactive({ready: false, show: true, readOnly: false})
const loading = ref(false);
onMounted(() => {
  console.log("合同到期结束-申请信息详情页·······")
  console.log(props.param)

  state.readOnly = props.param.record.readOnly
  nextTick(() => {
  });
})

const baseDataReady = (voInfo) => {
  _this.baseVoInfo = voInfo
}
const endDataReady = (voInfo) => {
  _this.endVoInfo = voInfo
}

const endFileFormReady = (voList) => {
  _this.endFileVoList = voList
  _this.endFileVoList.setColumnTemplate('op', (text, record, i) => {
    if (record.fileId != null && record.fileId !== undefined && record.fileId.length > 0) {
      return (
          <div>
            <a onClick={() => look(text, record, i)}>查看</a>&nbsp;&nbsp;
            |&nbsp;&nbsp;
            <a onClick={() => downLoad(text, record, i)}>下载</a>
          </div>
      )
    } else {
      return (
          <div>
          </div>
      )
    }
  })

}
const downLoad = (text, record, i) => {
  _this.$rest.download(`/contractexpiration/download/${props.param.contractExpirationId}`, "get", {}, undefined, 'default', 'after');
}
const look = (text, record, i) => {
  _this.$previewDocument({fileId: record.fileId, fileName: record.fileName})
}
const genFile = () => {
  loading.value = true;
  const endTime = _this.endVoInfo.getData().endTime
  const endType = _this.endVoInfo.getData().endType
  if (endTime == null || endTime === undefined || endTime.length === 0) {
    _this.$Message.error("请先填写结束日期");
    loading.value = false
    return;
  }
  if (endType == null || endType === undefined || endType.length === 0) {
    _this.$Message.error("请先填写结束类型");
    loading.value = false;
    return;
  }
  _this.$rest.post('/contractexpiration/save', {
    "data": {
      ..._this.endVoInfo.getData(),
    }
  }, null, 'after').then(() => {
    _this.$rest.post('/contractexpiration/genFile', {
      "data": {
        "contractExpirationId": props.param.contractExpirationId,
      }
    }, null, 'after').then(() => {
      _this.$Message.success("操作成功");
      _this.endFileVoList.refresh();
      loading.value = false;
    }).catch(e => {
      _this.$Message.error(e.message);
      loading.value = false;
    });
  }).catch(e=>{
    _this.$Message.error(e.message);
    loading.value = false;

  })
}

const delFile = () => {
  _this.$Modal.confirm({
    title: "删除提示",
    content: "是否确认删除",
    onOk: () => {
      _this.$rest.post('/contractexpiration/delFile', {
        "data": {
          "contractExpirationId": props.param.contractExpirationId,
        }
      }, null, 'after').then(() => {
        _this.$Message.success("操作成功");
        _this.endFileVoList.refresh();
      }).catch(e => {
        _this.$Message.error(e.message);
      });
    },
    onCancel() {
    }
  })

}

const endFileDataReady = (voList) => {
  _this.endFileVoList = voList

  if (!state.readOnly) {
    state.ready = true;
    if (_this.endFileVoList.getData().length > 0) {
      state.show = _this.endFileVoList.getData()[0].fileId
    } else {
      state.show = false;
    }
  }


};


const getContractEndInfo = () => {
  return _this.endVoInfo.getData();
}

const getContractEndFile = () => {
  return _this.endFileVoList.getData();
}

const validate = (cb) => {
  _this.endVoInfo.validate(cb, _this.endVoInfo.getData(), true)

}

const _render = () => {
  return (
      <Spin spinning={loading.value}>
        <div>
          <Fieldset legend="合同基本信息">
            <DetailInfo
                contextPath="after"
                dataFormId="contractexpiration-applyInfoContractBaseInfo"
                dataReady={baseDataReady}
                params={{contractId: props.param.contractId,contractExpirationId: props.param.contractExpirationId}}
            />
          </Fieldset>
          <Fieldset legend="合同结束信息">
            <DetailInfo
                dataFormId="contractexpiration-applyInfoContractEndInfo"
                dataReady={endDataReady}
                contextPath="after"
                params={{contractExpirationId: props.param.contractExpirationId}}
                reading = {props.param.readOnly}
            />
          </Fieldset>
          {props.param.readOnly?<Fieldset legend="合同结束文件">
            <DataTable
                dataFormId="contractexpiration-applyInfoContractEndFile"
                formReady={endFileFormReady}
                dataReady={endFileDataReady}
                contextPath="after"
                params={{contractExpirationId: props.param.contractExpirationId}}
            />
          </Fieldset> :
          <Fieldset legend="合同结束文件">
            {state.ready ? !state.show ? <Button type="primary"style={{marginBottom:'5px'}} onClick={genFile}>生成所有权转让书</Button> :
                <Button type="primary" onClick={delFile}>删除所有权转让书</Button> : ''}
            <DataTable
                dataFormId="contractexpiration-applyInfoContractEndFile"
                formReady={endFileFormReady}
                dataReady={endFileDataReady}
                contextPath="after"
                params={{contractExpirationId: props.param.contractExpirationId}}
            />
          </Fieldset>}


        </div>
      </Spin>
  )
}
defineExpose({
  // 暴露方法供父组件调用
  getContractEndInfo,
  validate,
  getContractEndFile
})
</script>
