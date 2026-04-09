<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import config from "@/lib/config";
import presonPerformanceRankConfigAdd from "./presonPerformanceRankConfigAdd.vue";
import uploadView from "./uploadView.vue";
import { onUnmounted,onBeforeMount ,ref} from "vue"; //引入
import { utils } from "@amix/tools";
import { DataTable } from '@amix/components';

let _this = getCurrentInstance().proxy;
let insThis = {};
const { formatDate } = utils;
const props = defineProps({});

const state = reactive({
  adSearchTerm: {},
});

const formReady = (voList) => {
  insThis.voList = voList;
  insThis.voList.addButton([
    {
      type: "primary",
      icon: "Icon-Btn-Add-2",
      name: "新增",
      // permissionCode: "B76",
      onClick: () => openAddInfo(),
    },
    {
      name: "修改",
      type: "primary",
      icon: "Icon-Btn-Add-2",
      onClick: () => modifyUpdateInfo(),
    },
    {
      name: "删除",
      type: "primary",
      icon: "Icon-Btn-Add-2",
      onClick: () => deleteInfo(),
    },

    {
      type: "primary",
      icon: "Icon-Btn-Add-2",
      name: "导入目标",
      // permissionCode: "B76",
      onClick: () => uploadExcelTemplate(),
    },
    {
      type: "primary",
      icon: "Icon-Btn-Add-2",
      name: "导出",
      // permissionCode: "B76",
      onClick: () => handleExport(),
    },
  ]);
};

const dataReady = (voList) => {};

const dragEquipmentImgsRef = ref({});

// ref={zdBaseManualInfoRef}  updateUploadFlag={updateUploadFlag}
const uploadExcelTemplate = () => {
  const modalRef=_this.$openModal(<uploadView param={{ id: 'preson' }} tableRefresh={tableRefresh}/>, {
    title: '导入目标',
    class: 'deliveryModal',
    width: "960px",//设置宽度，用来正常展示文件拖拽框及其提示文本
    footer: [
      <>
      <Button
        type =  "primary"
          onClick={() =>downMedicalAllUserExcel()}
        >员工清单</Button>
        <Button
          type =  "primary"
          // key="ok"
          onClick={() => downloadTemplate()}
        >下载模板</Button>
      </>
    ],
    onCancel: () => {
    }
  });
}


const handleExport = () => {
  const dateStr = formatDate(new Date(), "yyyy-MM-dd");
  insThis.voList.exportExcel(true, "个人目标配置" + dateStr);
};

///定义组件引用对象
const addEnterpriseInfoRef = ref({});

const openAddInfo = () => {
  _this.$openModal(<presonPerformanceRankConfigAdd param={{ id: null }} />, {
    title: "新增目标",
    defaultButton: true,
    width: "480px",
    onOk: (modal, com, btn) => {
      com.saveCollateralSingle((errors, values) => {
        if (!errors) {
          modal.close();
          tableRefresh();
        }
      });
      // ref={addEnterpriseInfoRef}
      // addEnterpriseInfoRef.value.getVoInfo().validate((error) => {
      //   if (!error) {
      //     console.log('addEnterpriseInfoRef.value.getVoInfo:'+addEnterpriseInfoRef.value.getVoInfo())

      //   }
      // });
    },
  });
};

const deleteInfo = () => {
  const row = insThis.voList.getSelectedRow();

  if (!row) {
    _this.$Message.error("请选中一条记录");
    return;
  }
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: "是否确认删除本行数据?",
    onOk: () => {
      insThis.voList
        .invoke("delete", row)
        .then((res) => {
          _this.$Message.info("删除成功");
          tableRefresh();
        })
        .catch((e) => {
          _this.$Message.error(e.message);
        });
    },
  });
};

const modifyUpdateInfo = () => {
  const row = insThis.voList.getSelectedRow();

  if (!row) {
    _this.$Message.error("请选中一条记录");
    return;
  }

  _this.$openModal(<presonPerformanceRankConfigAdd param={{ id: row.id }} />, {
    title: "修改目标",
    defaultButton: true,
    width: "480px",
    onOk: (modal, com, btn) => {
      com.saveCollateralSingle((errors, values) => {
        if (!errors) {
          modal.close();
          tableRefresh();
        }
      });
      // ref={addEnterpriseInfoRef}
      // addEnterpriseInfoRef.value.getVoInfo().validate((error) => {
      //   if (!error) {
      //     console.log('addEnterpriseInfoRef.value.getVoInfo:'+addEnterpriseInfoRef.value.getVoInfo())

      //   }
      // });
    },
  });
};


const render=ref(null);
const getDataStatus = () => {
  _this.$rest
    .get(`/performance/getDataStatus`, undefined, undefined, "config")
    .then((res) => {
      console.log("/performance/getDataStatus ==>res" + res);
      if (res) {
        state.adSearchTerm = { targetYear: { value: res, __opt: "Equal" } };
      }
        render.value = (
        <DataTable
          dataFormId="targetconf-presonPerformanceRankConfigList"
          formReady={formReady}
          dataReady={dataReady}
          adSearchTerm={state.adSearchTerm}
          openAdSearch={true}
          autoScroll={true}
          pageSize={20}
          contextPath={"config"}
      /> );
    });
};

const downloadTemplate = () => {
  _this.$rest.download("/performance/downloadpresonTemplate");
};

const downMedicalAllUserExcel = () => {
 _this.$rest.download("/performance/downMedicalAllUserExcel");

}

const tableRefresh = () => {
  insThis.voList.refresh();
};

//页面挂载前，初始化数据源
onBeforeMount(() => {
  getDataStatus();
});


//清理
onUnmounted(() => {
  Object.keys(insThis).map((key) => {
    insThis[key] = null;
  });
});
</script>

<style lang="less"></style>
