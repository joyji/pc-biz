<template>
    <component :is='render'></component>
</template>

<script setup lang='jsx'>
import { DataTable, DetailInfo, openModal } from '@amix/components';
import { Row, Col } from 'ant-design-vue'


const _this = getCurrentInstance().proxy;
const props = defineProps({
    param: Object,

});
console.log(props);
const state = reactive({
    selectPage:{},
});
const pageFormReady = (volist) => {
    _this.pageList = volist;
    if(!props.param.readOnly){
        _this.pageList.addButton(
        [{
            name: langData.base.appframe.system.add,
            type: 'primary',
            icon: 'Icon-Btn-Add-2',
            onClick: addPage
        }, {
            selectBind: true,
            name: '修改',
            onClick: editPage
        }, {
            selectBind: true,
            name: langData.base.appframe.system.delete,
            onClick: deletePage
        }]
    )
    }
  

}
const pageItemFormReady = (volist) => {
    _this.pageItemList = volist;
    if(!props.param.readOnly){
        _this.pageItemList.addButton(
        [{
            name: langData.base.appframe.system.add,
            type: 'primary',
            icon: 'Icon-Btn-Add-2',
            onClick: addPageItem
        }, {
            selectBind: true,
            name: '修改',
            onClick: editPageItem
        }, {
            selectBind: true,
            name: langData.base.appframe.system.delete,
            onClick: deletePageItem
        }]
    )
    }
   
}
const addPage = () => {
    openModal(<DetailInfo
        dataFormId={'system-PageInfo'}
        formReady={voinfo => _this.pageInfo = voinfo}
        params={{ id: null }}
    />, {
        title: '新增页面',
        defaultButton: true,
        onOk: (modal) => {
            _this.pageInfo.saveData(undefined, { menuId: props.param.id }).then(() => {
                modal.close()
                _this.pageList.refresh()
            })
        }
    })
}
const editPage = () => {
    openModal(<DetailInfo
        dataFormId={'system-PageInfo'}
        formReady={voinfo => _this.pageInfo = voinfo}
        params={{ id: _this.pageList.getSelectedRow().id }}
    />, {
        title: '修改页面',
        defaultButton: true,
        onOk: (modal) => {
            _this.pageInfo.saveData(undefined, { menuId: props.param.id }).then(() => {
                modal.close()
                _this.pageList.refresh()
            })
        }
    })
}
const deletePage = () => {
    _this.$Modal.confirm({
        title: langData.base.appframe.showCase.deleteConfirm,
        content: '您确定删除吗？删除后数据不可恢复！',
        onOk: () => {
            _this.pageList.deleteRow(_this.pageList.getSelectedRow())
            state.selectPage={}
            
        },
        onCancel: () => {

        }
    })
}
const addPageItem = () => {
    
    openModal(<DetailInfo
        dataFormId={'system-PageItemInfo'}
        formReady={voinfo => {_this.pageItemInfo = voinfo
        _this.pageItemInfo.setValue('pageName',state.selectPage.pageName)
        }}
        params={{ id: null }}
    />, {
        title: '新增按钮',
        defaultButton: true,
        onOk: (modal) => {
            _this.pageItemInfo.saveData(undefined, {pageId:state.selectPage.pageId,menuId:state.selectPage.menuId,pageName:state.selectPage.pageName}).then(() => {
                modal.close()
                _this.pageItemList.refresh()
            })
        }
    })
}

const editPageItem = () => {
    openModal(<DetailInfo
        dataFormId={'system-PageItemInfo'}
        formReady={voinfo => _this.pageItemInfo = voinfo}
        params={{ id: _this.pageItemList.getSelectedRow().id }}
    />, {
        title: '修改按钮',
        defaultButton: true,
        onOk: (modal) => {
            _this.pageItemInfo.saveData().then(() => {
                modal.close()
                _this.pageItemList.refresh()
            })
        }
    })
}

const deletePageItem = () => {
    _this.$Modal.confirm({
        title: langData.base.appframe.showCase.deleteConfirm,
        content: '您确定删除吗？删除后数据不可恢复！',
        onOk: () => {
            _this.pageItemList.deleteRow(_this.pageItemList.getSelectedRow())
        },
        onCancel: () => {

        }
    })

}

const selectPage = (key, record) => {
    state.selectPage =record[0]
}
const render = () => {
    return (
        <div>
            <Row>
                <Col span={12}>
                    <DataTable
                        dataFormId={'system-PageList'}
                        params={{ menuId: props.param.id }}
                        formReady={pageFormReady}
                        onSelectRow={selectPage}
                        canSelect={true}
                    />
                </Col>
                <Col span={12}>
                    {state.selectPage.id &&
                        <DataTable
                            dataFormId={"system-PageItemList"}
                            formReady={pageItemFormReady}
                            params={{ id: state.selectPage.id}}
                            canSelect={true}

                        />

                    }
                </Col>
            </Row>

        </div>
    )
}
</script>
<style lang='less'></style>
