<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

const _this = getCurrentInstance().proxy;

const props = defineProps(['param']);

const formReady = async (voList) => {
  _this.voList = voList;
  voList.addButton([{
    name: '测算本月分类',
    permissionCode: 'B454',
    type: 'primary',
    onClick: handleCalculate
  }]);
}

const dataReady = async (voList) => {
  _this.voList = voList;
  _this.voList.setColumnTemplate('requestNo', (text, record, i) => {
    return <a onClick={() => { 
      if (record.migrationFlag && record.migrationFlag === 'Y') {
        _this.$Message.error("迁移数据，不支持查看");
        return;
      }
      handleShowDetail(record) 
    }}>{record.requestNo}</a>
  });
}

// 测算详情
const handleShowDetail = (record) => {
  // 如果是待提交状态 则可编辑 否则只读
  if ((record.applyStatus === '1' || record.applyStatus === '2') && _this.$cache.getUser().id === record.createdBy) {
    _this.$flexTabs.open('资产分类本月测算', 'After/AssetCategory/AssetCategoryProcessor', {
      record: { taskId: record.taskId, taskName: record.taskName },
      preId: _this.$param().__id
    });
  } else {
    _this.$flexTabs.open("资产分类本月测算", "Common/Workflow/TaskProcess/HistTaskPage", {
      record: {
        taskId: record.taskId,
        objectKey: "AssetCategoryProcess",
        objectNo: record.taskId,
      },
      contextPath: 'After',
      preId: _this.$param().__id,
    })
  }
}

// 测算本月分类
const handleCalculate = () => {
  _this.voList.invoke('apply', {}).then((value) => {
    _this.voList.refresh();
    _this.$flexTabs.open('资产分类本月测算', 'After/AssetCategory/AssetCategoryProcessor', {
      record: value,
      preId: _this.$param().__id
    });
  }).catch(e => {
    console.log('测算本月分类发生错误', e);
    _this.$Message.error(e.message);
  });
}

// 刷新数据
const tableRefresh = () => {
  _this.voList.refresh();
}

const render = () => {
  return (
    <DataTable
      dataFormId="assetcategory-AssetCategoryList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      pageSize={20}
      autoScroll={true}
    />
  );
}
</script>
