<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { reactive } from "vue";
import { Message } from "@amix/components/src/index";
import { formatDate } from "@amix/tools/src/utils";
import LettersNonStandardTaskContactList from "./LettersNonStandardTaskContactList";
import LettersNonStandardTaskFileList from "./LettersNonStandardTaskFileList";
import dayjs, { Dayjs } from 'dayjs';

const isEmptyList = ref(false);
const _this = getCurrentInstance().proxy;

const props = defineProps(["data", "param", 'readOnly']);

const state = reactive();

const contactList = ref(null);
const fileList = ref(null);

const changeDate = (value) => {
  const result = formatDate(new Date(value), "yyyy-MM-dd") + " 08:00:00";
  _this.voInfo.setValue("scheduleSendTime", result);
};

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;

  if (!props.readOnly) {
    _this.voInfo.setItemSuffix("contractNo", () => {
      return chooseContractComponent;
    });
  }
  voInfo.setItemTemplate("scheduleSendTime", () => {
    return (
      <DatePicker
        disabledDate={disabledDate}
        format="YYYY-MM-DD HH:mm:ss"
        onChange={(value) => changeDate(value)}
      />
    );
  });
};

const disabledDate = (current) => {
  return current && current <= dayjs().endOf("day").subtract(0, "day");
};

const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
  if (props.readOnly) {
    pageReadOnly();
  }
};

// 选择合同组件
const chooseContractComponent = (
  <DataTablePicker
    dataFormId="letters-ContractChooseList"
    contextPath="after"
    pageSize={10}
    title="选择合同"
    onOk={(e, row) => {
      if (!row) {
        Message.error("请选择一条数据");
        return;
      }
      _this.voInfo.setValue("contractId", row.contractId);
      _this.voInfo.setValue("contractNo", row.contractNo);
      _this.voInfo.setValue("repaymentCustId", row.repaymentCustId);
      _this.voInfo.setValue("repaymentCustName", row.repaymentCustName);
      _this.voInfo.setValue("bizForm", row.bizForm);
      _this.voInfo.setValue("productId", row.productId);
      _this.voInfo.setValue("custId", row.custId);
      _this.voInfo.setValue("lessorId", row.lessorId);
      _this.voInfo.setValue("lessorName", row.lessorName);
      _this.voInfo.setValue("projNo", row.projNo);
      _this.$rest.get("/letters/getContactList/" + row.repaymentCustId, {}).then((res) => {
        contactList.value._this.voList.setData(convertContactData(res.data));
      })
        .catch((error) => {
          console.log(error.message);
        });
    }}
  />
);


// 页面只读
const pageReadOnly = () => {
  _this.voInfo.setValueReadonly('contractNo', true);
  _this.voInfo.setReadingMode('contractNo', true);
  _this.voInfo.setReadingMode('fileType', true);
  _this.voInfo.setReadingMode('bizForm', true);
  _this.voInfo.setReadingMode('scheduleSendTime', true);
  _this.voInfo.setReadingMode('repaymentCustName', true);
  _this.voInfo.setReadingMode('fileContent', true);
  _this.voInfo.setReadingMode('sendChannel', true);
  _this.voInfo.setReadingMode('reason', true);
}

const convertContactData = (dataList) => {
  const items = [];
  dataList.forEach((element) => {
    items.push({
      recipientUnitName: element.custName,
      recipientUnitId: element.custId,
      recipientName: element.name,
      recipientId: element.contactsId,
      isRecipient: element.isRecipient,
      mobile: element.mobilePhone,
      contactsEmail: element.email,
    });
  });
  return items;
};

// 获取承租人ID
const getCustId = () => {
  return _this.voInfo.getValue("custId");
}

const handleSave = (callback) => {
  const contactDataList = contactList.value._this.voList.getData();
  if (!contactDataList || contactDataList.length === 0) {
    _this.$Message.error("联系人信息不能为空");
    return;
  }

  _this.voInfo.validate((error) => {
    if (!error) {
      _this.voInfo.saveData((err, value) => {
        if (!err) {
          contactList.value._this.voList.invoke("saveContactData", {
            basicInfoId: props.param.applyId,
            data: contactDataList,
          }).then((value) => {
            if (callback) {
              callback();
            }
          }).catch((e) => {
            console.log(e);
            _this.$Message.error("保存联系人信息发生错误");
          });
        }
      });

      // fileList.value._this.voList.invoke("saveFileData", {
      //   basicInfoId: props.param.applyId,
      //   data: fileList.value._this.voList.getData(),
      // }).then((value) => {
      //   console.log(value);
      // }).catch((e) => {
      //   console.log(e);
      //   _this.$Message.error("保存发送文件数据发生错误");
      // });
    }
  });
};

const render = () => {
  return (
    <div>
      <Fieldset legend={"基本信息"} showArrow={true}>
        <DetailInfo
          dataFormId="letters-LettersNonStandardTaskBaseInfo"
          formReady={formReady}
          dataReady={dataReady}
          contextPath="after"
          params={{ applyId: props.param.applyId }}
        />
      </Fieldset>
      <Fieldset legend={"联系人信息"} showArrow={true}>
        <LettersNonStandardTaskContactList
          ref={contactList}
          getCustId={getCustId}
          basicInfoId={props.param.applyId}
          readOnly={props.readOnly}
          taskKey={_this.param.workflowTask.taskDefKey}
        />
      </Fieldset>
      <Fieldset legend={"上传文件"} showArrow={true}>
        <LettersNonStandardTaskFileList
          ref={fileList}
          basicInfoId={props.param.applyId}
          readOnly={props.readOnly}
          taskKey={_this.param.workflowTask.taskDefKey}
          isDone={_this.param.workflowTask.finishType === 'completed'}
        />
      </Fieldset>
    </div>
  );
};
defineExpose({
  handleSave,
});
</script>