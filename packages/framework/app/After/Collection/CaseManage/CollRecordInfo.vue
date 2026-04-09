<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import { Upload, Message } from "@amix/components";

const props = defineProps(["id"]);

const _this = getCurrentInstance().proxy;
const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setItemSuffix("file", () => {
    return (
      <Upload
        action={`/collection/case/uploadCollFile/${props.id}`}
        onChange={onChangeUploadFile}
        number={1}
        showProgress={false}
        name={"上传"}
      />
    )
  });

  _this.voinfo.addValidate('dateChange', (value, object) => {
    return new Promise((resolve, reject) => {
      if (value && new Date(value) < Date.now() - 8.64e7) {
        resolve({
          passed: false,
          message: '日期选择不可早于当天日期！'
        })
      } else {
        resolve({ passed: true })
      }
    })
  });

  _this.voinfo.setItemOnChange('collRecord', (value) => recordChange(value));
};

const dataReady = (voinfo) => {
  _this.voinfo = voinfo;
  console.log(voinfo.getData());
  // 催记记录选择 - 其他时，反馈信息必填
  if (voinfo.getData().collRecord && voinfo.getData().collRecord === '4') {
    _this.voinfo.setItemRequired('feedback', true);
  } else {
    _this.voinfo.setItemRequired('feedback', false);
  }

}

const onChangeUploadFile = (fileStatus, data) => {
  if (fileStatus === 'done') {
    Message.info('上传成功')
    _this.voinfo.setValue("file", data.response.data.fileName);
    _this.voinfo.setValue("fileId", data.response.data.fileId);
  } else if (fileStatus !== 'uploading') {
    Message.error('附件，仅支持word、excel、pdf、jpg、png')
  }
}


const recordChange = (value) => {
  // 催记记录选择 - 其他时，反馈信息必填
  if (value && value === '4') {
    _this.voinfo.setItemRequired('feedback', true);
  } else {
    _this.voinfo.setItemRequired('feedback', false);
  }
};

const save = () => {
  return new Promise((resolve, reject) => {
    _this.voinfo
      .saveData()
      .then((res) => {
        resolve && resolve(res);
      })
      .catch((e) => {
        reject && reject(e);
      })
  });
  // 调用自定义保存
  // _this.voinfo.invoke('saveValue',{..._this.voinfo.getData()}).then(res =>{
  //   if(res){
  //     _this.$Message.success('保存成功')
  //   }else{
  //     _this.$Message.success('保存失败')
  //   }
  // }).catch((err) =>{
  //   _this.$Message.error(err.message)
  // })

};
const render = () => {
  return (
    <div>
      <DetailInfo dataFormId="collection-CaseManageRecordInfo"
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
        params={{ id: props.id }} />
    </div>
  );
};
defineExpose({ save });
</script>
<style lang="less" scoped>
:deep(.ant-input-group-addon) {
  padding: 0;
}

:deep(.ant-input-group-addon) {
  .ant-upload>button {
    border: none !important;
  }
}
</style>