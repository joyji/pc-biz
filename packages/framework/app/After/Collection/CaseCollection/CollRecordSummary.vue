<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import { cache } from "@amix/tools";
import { Message, Upload } from "@amix/components";

const props = defineProps(["record", "collBasicInfo"]);

const _this = getCurrentInstance().proxy;
const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  const user = cache.getUser();
  const record = props.record;
  _this.voinfo.setValue("contactId", record.id);
  _this.voinfo.setValue("contactName", record.name);
  _this.voinfo.setValue("phone", record.phone);
  _this.voinfo.setValue("gender", record.gender);
  _this.voinfo.setValue("clientId", record.custId);
  _this.voinfo.setValue("relation", record.relationshipContacts);
  _this.voinfo.setValue("followUserId", user.id);
  _this.voinfo.setValue("collBasicInfoId", props.collBasicInfo.id);
  _this.voinfo.setValue("contractId", props.collBasicInfo.contractId);
  _this.voinfo.setValue("rentPlanId", props.collBasicInfo.rentPlanId);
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
  _this.voinfo.setItemSuffix("file", () => {
    return (
      <Upload
        action={`/collection/case/uploadCollFile/${props.payer}`}
        onChange={onChangeUploadFile}
        name={"上传"}
        showProgress={false}
        number={1}
      />
    )
  });
};

const onChangeUploadFile = (fileStatus, data) => {
  if (fileStatus === 'done') {
    Message.success('上传成功')
    _this.voinfo.setValue("file", data.response.data.fileName);
    _this.voinfo.setValue("fileId", data.response.data.fileId);
  } else {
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
      });
  });
};
const render = () => {
  return (
    <div>
      <DetailInfo
        dataFormId="collection-CaseCollRecordSummary"
        formReady={formReady}
        contextPath="after"
      />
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