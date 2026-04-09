<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Upload,Message} from '@amix/components';
import SupplierExemptionInfo from "./SupplierExemptionInfo.vue";
import OperateLogList from "./OperateLogList.vue";

const props = defineProps(['param'])
const attrs = useAttrs()
const _this = getCurrentInstance().proxy;
_this.childWindow = {};


const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
    name: "新增",
    type: "primary",
    icon: "Icon-Btn-Add-2",
    permissionCode: 'B517',
    onClick: () => addHighArea()
    // penProductInfo("ADD")
  }, {
    name: "修改",
    type: "primary",
    selectBind: true,
    permissionCode: 'B518',
    onClick: () => addHighArea(true)
  }, {
    name: "删除",
    type: "primary",
    selectBind: true,
    permissionCode: 'B519',
    onClick: () => deleteHighArea()
  }]);

  _this.volist.addTemplate([
    <Upload
        name='导入'
        action={'/supplier/uploadList'}
        onChange={uploadTestDataCallback2}
        permissionCode={'B520'}
    />])

  _this.volist.addButton([
    {
      name: '下载导入模板',
      permissionCode: 'B521',
      onClick: () => downTemplateData()
    }, {
      name: "操作记录",
      type: "secondary",
      permissionCode: 'B522',
      onClick: () => openOperateLog()
    }]);

}


const addHighArea = (flag) => {
  const rows = _this.volist.getSelectedRows();
  if (rows.size() > 1) {
    Message.warn('请选择一条数据');
    return
  }
  const id = flag ? rows[0].id : null;
  _this.$openModal(<SupplierExemptionInfo id={id} isModify={flag}/>, {
    title: flag ? '修改供应商豁免信息' : '新增供应商豁免信息',
    defaultButton: true,
    onOk: (modal, component, btn) => {
      component.saveData((err) => {
        if (!err) {
          modal.close();
          tableRefresh();
        } else {
          btn.setDisabled(false);
        }
      });
    },
    onCancel(a, b) {
    }
  });

}

const tableRefresh = () => {
  _this.volist.refresh();
}

const deleteHighArea = () => {
  _this.$Modal.confirm({
    title: langData.base.appframe.common.deleteConfirm,
    content: langData.base.appframe.common.areYouSureToDelete,
    okText: langData.base.appframe.common.ok,
    cancelText: langData.base.appframe.common.cancel,
    onOk: () => {
      const selectedRows = _this.volist.getSelectedRows();
      _this.volist.deleteRows(selectedRows)
    }
  });

}

const downTemplateData = () => {
  _this.$rest.download('/supplier/downloadTemplate')
}


const openOperateLog = () => {
  _this.$openModal(<OperateLogList/>, {
    title: '操作记录',
    defaultButton: true,
    onOk: (modal, component, btn) => {
      modal.close();
    },
    onCancel(a, b) {
    }
  });
}


/**
 * 导入Excel
 */
const uploadTestDataCallback2 = (status, ret) => {

  if (status === 'done') {
    _this.$Message.info("本次导入为覆盖式更新，请知悉");
    _this.$Message.success(`${langData.base.appframe.showCase.importRecordSuccessful}`)
    _this.volist.refresh()
  }
  if (status === 'error') {
    const a = ret.error.$Message;
    _this.$Message.error(ret.error.message)
    _this.volist.refresh()

  }
}


const render = () => {
  return <div>
    <DataTable
        dataFormId="configuration-SupplierExemptionList"
        formReady={formReady}
        nospaces
        autoScroll={true}
        pageSize={20}
        selectionType="multiple"
    />
  </div>;
}

</script>
<style lang='less'>
//@import "./style/index.less";
</style>
