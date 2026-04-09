<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import FileHistory from '../../FileHistory';
import MakingAmendsDocListItemInfo from './MakingAmendsDocListItemInfo';


const props = defineProps(["param", "dataFormId", "objectId", "objectType", "extendsParams"])
const _this = getCurrentInstance().proxy;

const state = reactive({});

const formReady = (voList) => {
  _this.voList = voList;
  if (!_this.readOnly) {
    _this.voList.addButton([{
      name: langData.base.appframe.common.add,
      icon: 'Icon-Btn-Add-2',
      onClick: openItemInfo
    }, {
      name: langData.base.appframe.common.detail,
      selectBind: true,
      onClick: editItemInfo
    }]);
  }
  const column = {
    title: langData.base.appframe.common.operation,
    key: 'buttonComponent',
    sortCode: '2000',
    width: 80,
    render: (text, record, index) => {
      return <div style={{
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-around'
      }}>
        <Upload
            action={`/common/FileOperateController/uploadFile/${record.itemId}/${_this.objectTypeThis}/${record.fileId}`}
            onChange={uploadFile}
            disabled={_this.readOnly || record.itemReading && record.itemReading === 'true'}
            buttonType={'a'}/>
        <Download action={`/common/FileOperateController/downloadFile/${record.fileId}`}
                  disabled={!record.fileId} beforeDownload={() => beforeDownloadFile(record)}
                  buttonType={'a'}/>
        <Icon type="Icon-Btn-Delete1"
              disable={record.itemCode || _this.readOnly || record.itemReading && record.itemReading === 'true'}
              onClick={() => deleteItem(record)}/>
      </div>;
    }
  };
  _this.voList.addColumn(column);
  _this.voList.setColumnTemplate('versionCode', (text, record, i) => {
    return <a onClick={() => viewHistory(record.fileId)}>{text}</a>;
  });
  _this.voList.setColumnTemplate('name', (text, record, i) => {
    return <a onClick={() => showFile(record)}>{text}</a>;
  });
}
const openItemInfo = () => {
  openItemInfoModal(null, null, null, langData.base.appframe.common.addListItem);
}
const editItemInfo = () => {
  const itemId = _this.voList.getSelectedValue('itemId');
  const itemCode = _this.voList.getSelectedValue('itemCode');
  const itemReading = _this.voList.getSelectedValue('itemReading');
  openItemInfoModal(itemId, itemCode, itemReading, langData.base.appframe.common.editListItem);
}
const openItemInfoModal = (itemId, itemCode, itemReading, title) => {
  _this.$openModal(<MakingAmendsDocListItemInfo objectId={_this.objectIdThis} objectType={_this.objectTypeThis}
                                                itemId={itemId} itemCode={itemCode} itemReading={itemReading}/>, {
    title: title,
    defaultButton: true,
    // width:'35%',
    refresh: tableRefresh,
    onOk: (a, b) => {
      b.docListItemInfoSave((err, value) => {
        if (!err) {
          a.close();
        }
      });
    },
    onCancel(a, b) {
    }
  });
}
const saveRecord = () => {
  _this.voList.saveData().then(() => {
    _this.$Message.success(langData.base.appframe.common.saveSuccess);
    // _this.closeSelf(true);
  });
}
const uploadFile = (fileStatus) => {
  if (fileStatus === "done") {
    _this.$Message.info(langData.base.appframe.common.uploadSuccessful);
    tableRefresh();
  } else if (fileStatus === "uploading") {
  } else {
    _this.$Message.info(langData.base.appframe.common.uploadFailed);
  }
}
const beforeDownloadFile = (row) => {
  if (!row.fileId) {
    _this.$Message.info(langData.base.appframe.common.pleaseUploadFiles);
    return false;
  }
}
const viewHistory = (fileId) => {
  if (!fileId) {
    _this.$Message.info(langData.base.appframe.common.pleaseUploadFiles);
    return false;
  }
  _this.$openModal(<FileHistory fileId={fileId}/>, {
    title: langData.base.appframe.common.checkTheAttachmentVersionHistory,
    defaultButton: false
  });
}
const showFile = (record) => {
  _this.$previewDocument({fileId:record.fileId,fileName:record.name})

  // const fileUrl = _this.$rest.getRequestURL(`/common/FileOperateController/showFile/${record.fileId}`);
  // _this.$flexTabs.open(`${langData.base.appframe.common.online}-${record.name}`, `ShowCase/Office/PDFViewerCase`, {
  //   url: fileUrl
  // });
}
const deleteItem = (row) => {
  if (row.itemCode) {
    _this.$Message.info(langData.base.appframe.common.canOnlyBeDeletedManuallyItem);
    return;
  }
  _this.$Modal.confirm({
    title: langData.base.appframe.common.deleteConfirm,
    content: `${langData.base.appframe.common.areYouSureToDeleteName.replace('{name}', row.itemName)}`,
    onOk: () => {
      _this.voList.deleteRows([row]);
    },
    onCancel: () => {
    }
  });
}
const tableRefresh = () => {
  _this.voList.refresh();
}

const render = () => {
  const {
    param,
    dataFormId,
    objectId,
    objectType,
    extendsParams
  } = props;
  _this.dataFormIdThis = dataFormId || param && param.dataFormId;
  _this.objectIdThis = objectId || param && param.objectId;
  _this.objectTypeThis = objectType || param && param.objectType;
  _this.extendsParamsThis = extendsParams || param && param.extendsParams;
  _this.readOnly = _this.extendsParamsThis && _this.extendsParamsThis.readOnly;
  return <div>
    <DataTable
        dataFormId={_this.dataFormIdThis ? _this.dataFormIdThis : 'common-CmonMakingAmendsDocList'}
        params={{
          ..._this.extendsParamsThis,
          objectId: _this.objectIdThis,
          objectType: _this.objectTypeThis
        }}
        // editMode={!_this.readOnly}
        formReady={formReady}
        showPagination={false}
        pageSize={999}
    />
  </div>;
}

</script>
<style lang='less'>

</style>
