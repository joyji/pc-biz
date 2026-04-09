<template>
  <component :is="renderDocListInit"/>
</template>
<script lang="jsx" setup>
import DocListInitInfo from './DocListInitInfo';

import {Col, GroupDataTable, Message, Row} from "@amix/components";

let _this  = getCurrentInstance().proxy

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([{
    key: 'addFile',
    name: '全量初始化',
    onClick: initAllDoclist,
    type: 'primary',
    style: {marginRight: '10px'}
  }, {
    key: 'addFile1',
    name: '指定分组初始化',
    onClick: initGroupDoclist,
    type: 'primary',
    style: {marginRight: '10px'}
  }, {
    key: 'addFile2',
    name: '指定阶段初始化',
    onClick: initPhaseDoclist,
    type: 'primary',
    style: {marginRight: '10px'}
  }, {
    name: '清除清单',
    onClick: clearDoclist,
    key: 'downLoadFiles',
    style: {marginRight: '10px'}
  }]);
};
const initAllDoclist = () => {
  openDoclistInitInfo("ALL", "初始化文档清单（全量）");
}

const initGroupDoclist = () => {
  openDoclistInitInfo("GROUP", "初始化文档清单（指定分组）");
}

const initPhaseDoclist = () => {
  openDoclistInitInfo("PHASE", "初始化文档清单（指定阶段）");
}

const clearDoclist = () => {
  _this.$rest.post(`/showcase/doclist/clear/DoclistInitDemo/DoclistInitDemo0001`).then((data) => {
    if (data) {
      Message.info("删除成功");
      _this.voList.refresh && _this.voList.refresh();
    }
  })
}
const openDoclistInitInfo = (initType, title) => {
  const datas = _this.voList.getData();
  if (datas && datas.length > 0) {
    _this.$Notify.info("为更好的展示效果，请先点击‘清除清单’按钮!");
    return;
  }
  _this.$openModal(<DocListInitInfo initType={initType}/>, {
    title,
    defaultButton: true,
    refresh: tableRefresh,
    onOk: (a, b, btn) => {
      b.initDoclist((err, value) => {
        if (!err) {
          a.close();
        }
        btn.setLoading(false);
        _this.voList.refresh && _this.voList.refresh();
      });
    }
  });
}
const formatGroupName = (voList, dataList, subList) => {
  if (subList[0].groupName) {
    return `${subList[0].groupName}(${subList.length})`;
  } else {

    return `langData.base.appframe.common.noGroup(${subList.length})`;
  }
};

const renderDocListInit = () => {
  return (
      <div>
        <Row>
          <Col span={24}>
            <GroupDataTable
                dataFormId={'demo-DocListInitList'}
                params={{objectId: 'DoclistInitDemo0001', objectType: 'DoclistInitDemo'}}
                formReady={formReady}
                groupIdField={"groupCode"}
                groupName={formatGroupName}
                defaultOpenAllKeys={true}
                showPagination={false}
                pageSize={999}
            />
          </Col>
        </Row>
      </div>
  );
}
</script>
