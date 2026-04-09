<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Upload,Message} from '@amix/components';
import SupplierBlackInfo from "./SupplierBlackInfo.vue";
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
    permissionCode: 'B523',
    onClick: () => addHighArea()
    // penProductInfo("ADD")
  }, {
    name: "修改",
    type: "primary",
    selectBind: true,
    permissionCode: 'B524',
    onClick: () => addHighArea(true)
  }, {
    name: "删除",
    type: "primary",
    selectBind: true,
    permissionCode: 'B525',
    onClick: () => deleteHighArea()
  }]);

  _this.volist.addTemplate([
    <Upload
        name='导入'
        action={'/supplierBlack/uploadList'}
        onChange={uploadTestDataCallback2}
        permissionCode={'B526'}
    />])

  _this.volist.addButton([
    {
      name: '下载导入模板',
      permissionCode: 'B527',
      onClick: () => downTemplateData()
    }, {
      name: "操作记录",
      type: "secondary",
      permissionCode: 'B528',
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
  _this.$openModal(<SupplierBlackInfo id={id} isModify={flag}/>, {
    title: flag ? '修改供应商信息' : '新增供应商信息',
    defaultButton: true,
    // isModify:flag,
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
  _this.$rest.download('/supplierBlack/downloadTemplate')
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
        dataFormId="configuration-SupplierBlackList"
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
