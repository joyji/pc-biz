<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import TextTemplateInfo from './TextTemplateInfo';
import {Message,Modal} from "@amix/components";

let _this  = getCurrentInstance().proxy
_this.voList = null

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    name: langData.base.appframe.configuration.add,
    onClick: () => openTextTemplateInfo()
  }, {
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    name: '修改',
    selectBind: true,
    onClick: () => openTextTemplateInfo()
  }, {
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    name: '复制',
    selectBind: true,
    onClick: () => openTextTemplateInfo(true)
  }, {
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    name: '失效',
    selectBind: true,
    onClick: () => invalidTemplateInfo()
  }]);
};

const openTextTemplateInfo = (copy) => {
  let record = _this.voList.getSelectedRow();
  _this.$openModal(
      <TextTemplateInfo
          templateCode={record?.templateCode}
          langData={langData}
          copy={copy}
      />, {
        title: record ? langData.base.appframe.common.detail : langData.base.appframe.common.add,
        defaultButton: true,
        width: '35%',
        onOk: (modal, component, btn) => {
          component.saveData((err, value) => {
            if (!err) {
              tableRefresh();
              modal.close();
            } else {
              btn.setLoading(false);
            }
          });
        },
        onCancel: () => {
        }
      });
};



const invalidTemplateInfo = () => {
  let record = _this.voList.getSelectedRow();
  Modal.confirm({
    title: '确认',
    content: '该模板失效后将不再发送消息，请确认？',
    onOk: () => {
      record.templateStatus = 'INVALID';
      _this.voList.invoke('invalidTemplateInfo', record).then((value) => {
        if (value) {
          Message.success("操作成功");
          tableRefresh();
        }else{
          Message.error("操作失败");
        }
      }).catch((err) => {
        Message.error("操作失败");
      });
    }
  })

}

const dataReady = (voList) => {
  // voList.setColumnTemplate('templateCode', (text, record, i) => {
  //     return (
  //         <a onClick={() => openTextTemplateInfo(record)}>{text}</a>
  //     );
  // });
};

const tableRefresh = () => {
  _this.voList.refresh();
};


const render = () => {
  return (
      <DataTable
          dataFormId="configuration-ConfTextTemplateList"
          formReady={formReady}
          dataReady={dataReady}
      />
  )
}
</script>

<style lang="less">

</style>
