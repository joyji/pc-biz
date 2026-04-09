<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import { rest } from '@amix/components';
import LeaveCaseManagementInfo from "./LeaveCaseManagementInfo"
import {getPermissions} from "@/lib/permissions";

const props = defineProps([]);

const _this = getCurrentInstance().proxy;

const state = reactive({
  corpName: '',
  collCompId: ''
});

const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.addButton([
    {
      selectBind: true,
      name: "留案比例修改",
      permissionCode: "B173",
      onClick: saveInfo,
    },
  ]);
  if (getPermissions('L30')) {
    _this.volist.setColumnTemplate("contractInfo", (text, record, i) => {
      return (
        <div>
          <a onClick={() => viewCorpDetail(record)}>{text}</a>
        </div>
      )
    })
  }
}

const viewCorpDetail = (record) => {
  _this.$flexTabs.open(`${"查看详情"}`, 'After/Collection/LeaveCaseManagement/CorpLeaveCaseList', {
    corpId: record.corpId,
  })
}

const saveInfo = () => {
  const selectedRow = _this.volist.getSelectedRow();
  if (!selectedRow) {
    _this.$Message.warn("请至少选择一条！");
    return;
  }
  _this.$openModal(<LeaveCaseManagementInfo id={selectedRow.id} />, {
    defaultButton: true,
    title: "留案比例详情",
    refresh: tableRefresh,
    onOk: (modal, component, btn) => {
      component
        .save()
        .then((res) => {
          tableRefresh();
          modal.close();
        })
        .catch((e) => {
          _this.$Message.error(e.message);
          btn.setLoading(false);
        });
    },
  });
};

const tableRefresh = () => {
  _this.volist.refresh();
};
const render = () => {
  return (
    <div>
      <DataTable dataFormId="collection-LeaveCaseManagementList"
        formReady={formReady}
        contextPath="after"
        pageSize={20} 
        autoScroll={true}
      />
    </div>
  );
};
</script>
