<template>
    <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["param", "id"]);
const _this = getCurrentInstance().proxy;
let insThis = {};

import ModelListPick from './ModelListPick';


const state = reactive({
    selectedKeys: []//用来保存实时头部表单信息
})

const formReady = async (voInfo) => {
    insThis.voInfo = voInfo;
    insThis.voInfo.setReadingMode('roleName', true);
    insThis.voInfo.setValueReadonly('roleName', true);
    insThis.voInfo.setValueReadonly('processName', true);
    insThis.voInfo.setReadingMode('processName', true);

    insThis.voInfo.setItemNotes(
        "processName",
        () => {
          return (
            <Button onClick={handleAll}>全部流程</Button>
          );
        },
        true
      );
};

const dataReady = async (voInfo) => {
    insThis.voInfo = voInfo;
    let processKeyStr = insThis.voInfo.getValue('processKey');
    if (processKeyStr) {
        state.selectedKeys = processKeyStr.split(',');
    }
    let id = insThis.voInfo.getValue('id');
    if (!id) {
        insThis.voInfo.setItemSuffix('roleName', () => {
            return <DataTablePicker
                dataFormId="system-RoleList"
                contextPath="config"
                pageSize={10}
                title='选择角色'
                onOk={(e, row) => {
                    if (!row) {
                    Message.warn('请选择一条数据');
                    return;
                    }
                    insThis.voInfo.setValue("roleName", row.name);
                    insThis.voInfo.setValue("roleCode", row.code);
                }}
                />;
        })
    }

    
    insThis.voInfo.setItemSuffix('processName', () => {
        return (
        <Icon type="Icon-Form-SelectPopup-Nomal" onClick={()=>{
            _this.$openModal(<ModelListPick selectedKeys={state.selectedKeys} />, {
                defaultButton: true,
                width: '55%',
                title: '选择流程',
                onOk: (modal, compnent, btn) => {
                    modal.close();
                    let rows = compnent.getSelectedRows();
                    let processKey = [];
                    let processName = [];
                    rows.forEach(item => {
                        processKey.push(item.modelKey);
                        processName.push(item.name);
                    });
                    state.selectedKeys = processKey;
                    insThis.voInfo.setValue("processKey", processKey.join(','));
                    insThis.voInfo.setValue("processName", processName.join(','));
                }
            })
        }} />
      )
    })
};

const handleSave = (callback) => {
    insThis.voInfo.validate(error => {
        if (!error) {
            insThis.voInfo.saveData((err, value) => {
                if (!err) {
                if (callback) {
                    callback();
                }
                }
            });
        }
    });
};


const handleAll = () => {
    insThis.voInfo.setValue("processKey", 'ALL');
    insThis.voInfo.setValue("processName", '所有流程');
};


const render = () => {
    return (
        <div>
            <DetailInfo dataFormId= "system-ProcessRoleInfo"
                params = {{ id: props.id }}
                contextPath = "config"
                formReady = { formReady }
                dataReady = { dataReady }
            />
        </div>
    );
  };

  
defineExpose({
    handleSave
})
</script>