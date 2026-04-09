<template>
    <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import ProcessRoleInfo from './ProcessRoleInfo';

let _this = getCurrentInstance().proxy
const props = defineProps({
})

const state = reactive({
})

const formReady = (voList) => {
    _this.voList = voList
    _this.voList.addButton([
        {
            name: '新增',
            type: 'secondary',
            onClick: handleAdd
        },
        {
            name: '修改',
            type: 'secondary',
            selectBind: true,
            onClick: handleEdit
        },
        {
            name: '删除',
            type: 'secondary',
            selectBind: true,
            onClick: handleDelete
        }]);
}

const dataReady = (voList) => {
};

const tableRefresh = () => {
    _this.voList.refresh()
}

//新增
const handleAdd = () => {
    _this.$openModal(<ProcessRoleInfo />, {
        defaultButton: true,
        width: '55%',
        title: '新增',
        id: undefined,
        onOk: (modal, compnent, btn) => {
        compnent.handleSave((err, value) => {
            if (!err) {
                tableRefresh();
                modal.close();
            } else {
                btn.setLoading(false);
            }
        });
        }
    });
}



// 删除用印
const handleDelete = () => {
  const selectRows = _this.voList.getSelectedRows();
  _this.$Modal.confirm({
    title: "提示",
    content: "是否确定删除？",
    onOk: () => {
      _this.voList.deleteRows(selectRows);
    }
  })
}

//修改
const handleEdit = () => {
    const selectRows = _this.voList.getSelectedRows();
    if (selectRows.length > 1) {
        _this.$Message.error('请选中一条记录进行修改');
        return;
    }
    _this.$openModal(<ProcessRoleInfo />, {
        defaultButton: true,
        width: '55%',
        title: '修改',
        id: selectRows[0]['id'],
        onOk: (modal, compnent, btn) => {
        compnent.handleSave((err, value) => {
            if (!err) {
                tableRefresh();
                modal.close();
            } else {
                btn.setLoading(false);
            }
        });
        }
    });
}

const _render = () => {
    return (
        <DataTable
           dataFormId= "system-ProcessRoleList"
            formReady = { formReady }
            dataReady = { dataReady }
            pageSize = { 15}
            selectionType = { "multiple"}
            params = {{ }}
            contextPath = "config"
            autoScroll = { true}
    />
    )
}
</script>
<style lang='less'></style>