<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import { DetailInfo } from '@amix/components'


let _this  = getCurrentInstance().proxy

const props = defineProps({
  defKey: String
})

let dataTable = null;
let infoObj = null;

const formReady = (vm) => {
  dataTable = vm;

  dataTable.addButton([
    {
      name: langData.base.appframe.configuration.add,
      type: 'primary',
      icon: 'Icon-Btn-Add-2',
      onClick: openLandmarkItemInfo,
    },
    {
      type: 'success',
      icon: 'Icon-Table-Details-Nomal',
      name: langData.base.appframe.configuration.saveList,
      onClick: saveLandmarkItem,
    },
    {
      selectBind: true,
      danger: true,
      name: langData.base.appframe.configuration.delete,
      onClick: deleteLandmarkItem,
    },
  ]);
};

const infoFormReady = (vm) => {
  infoObj = vm;
  infoObj.setValue('defKey', props.defKey);
};

const openLandmarkItemInfo = () => {
  _this.$openModal(
      <div>
        <DetailInfo dataFormId='configuration-LandmarkItemInfo' formReady={infoFormReady}/>
      </div>,
      {
        title: langData.base.appframe.configuration.addMilestoneItems,
        width: '50%',
        defaultButton: true,
        onOk: (modal, component, but) => {
          infoObj.saveData().then((res) => {
            modal.close();
            dataTable.refresh();
          });
        },
        onCancel(a, b) {
        },
      }
  );
};

const deleteLandmarkItem = () => {
  const selectedRows = dataTable.getSelectedRows();
  _this.$Modal.confirm({
    title: langData.base.appframe.configuration.deleteConfirm,
    content: langData.base.appframe.configuration.areYouSureToDeleteUnrecoverable,
    onOk: () => {
      dataTable.deleteRows(selectedRows);
    },
    onCancel: () => {
    },
  });
};

const saveLandmarkItem = () => {
  dataTable.saveData().then((res) => {
    dataTable.refresh();
  });
};


const render = () => {
  return (
      props.defKey ? (
          <DataTable
              dataFormId="configuration-LandmarkItem"
              formReady={formReady}
              params={{defKey: props.defKey}}
              showPagination={false}
              pageSize={999}
              editMode
              scroll={{x: 880}}
          />
      ) : langData.base.appframe.configuration.pleaseSelectMilestoneAdditionalQualifications
  )
}
</script>

<style lang="less">
</style>
