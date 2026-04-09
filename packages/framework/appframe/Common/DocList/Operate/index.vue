<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import DocListItemInfo from './DocListItemInfo';
import FileHistory from '../../FileHistory';


const props = defineProps(["isDisabled", "param", "objectId", "objectType", "dataFormId", "extendsParams"])
const _this = getCurrentInstance().proxy;

const state = reactive({
  uuid: ''
});

const formReady = (voList) => {
  _this.voList = voList;
  let flag = true;
  if (undefined !== props.isDisabled) {
    flag = props.isDisabled;
  }
  // const isDisable = !!props.isDisabled;
  if (!_this.readOnly && flag) {
    _this.voList.addButton([{
      name: langData.base.appframe.common.add,
      icon: 'Icon-Btn-Add-2',
      onClick: openItemInfo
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
        <Download action={`/common/FileOperateController/downloadFile/${state.uuid}`}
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
  voList.setColFixed('buttonComponent', 'right');
}
const openItemInfo = () => {
  _this.$openModal(<DocListItemInfo doclistCode={_this.doclistCode} objectId={_this.objectIdThis}
                                    objectType={_this.objectTypeThis}/>, {
    title: langData.base.appframe.common.addListItem,
    defaultButton: true,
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
  return new Promise((res, rej) => {
    if (!row.fileId) {
      rej();
    } else {
      _this.$rest.get(`/common/FileOperateController/uuid/${row.fileId}`).then(data => {
        res({
          action: `/common/FileOperateController/downloadFile/${data}`
        });
      }).catch(error => {
        rej();
        _this.$Message.error(langData.base.appframe.common.fileExpired);
      });
    }
  });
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
    // _this.$Message.info('只能删除手动新增的资料清单明细项！');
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
const formatGroupName = (voList, dataList, subList) => {
  if (subList[0].groupName) {
    return `${subList[0].groupName}(${subList.length})`;
  } else {
    return `${langData.base.appframe.common.noGroup}(${subList.length})`;
  }
}

const render = () => {
  const {
    param,
    objectId,
    objectType,
    dataFormId,
    extendsParams
  } = props;
  _this.dataFormIdThis = dataFormId || param && param.dataFormId;
  _this.objectIdThis = objectId || param && param.objectId;
  _this.objectTypeThis = objectType || param && param.objectType;
  _this.extendsParamsThis = extendsParams || param && param.extendsParams;
  _this.readOnly = _this.extendsParamsThis && _this.extendsParamsThis.readOnly;
  return <div>
    <Row>
      <Col span={24}>
        <GroupDataTable
            dataFormId={_this.dataFormIdThis ? _this.dataFormIdThis : 'common-CmonDocListItemList'}
            params={{
              ..._this.extendsParamsThis,
              objectId: _this.objectIdThis,
              objectType: _this.objectTypeThis
            }}
            formReady={formReady}
            groupIdField={"groupCode"}
            // groupName={"groupName"}
            // defaultOpenKeys={['START_PROJECT_REPORT', '__ungroup']}
            groupName={formatGroupName}
            defaultOpenAllKeys={true}
            showPagination={false}
            pageSize={999}
        />
      </Col>
    </Row>
  </div>;
}

</script>
<style lang='less'>

</style>
