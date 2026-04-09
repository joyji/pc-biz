<script lang="jsx" setup>

    import {DataTable} from "@amix/components"
    
    import DoclistItemPropertyDetailInfo from "./DoclistItemPropertyDetailInfo.vue";
    let _this  = getCurrentInstance().proxy
    const props = defineProps({
        doclistCode: String,
        itemId: String
    })

    const formReady = (volist) => {
        _this.volist = volist;
        // if(_this.$cache.getUser().code==='zhaolong'){
            volist.addButton([{
            name: '新增',
            type: 'primary',
            onClick: addProperty
        }, {
            name: '修改',
            type: 'primary',
            onClick:modifyProperty
        },{
            name: '删除',
            type: 'danger',
            onClick: deleteRow
        }])
        // }
   
    }


    const addProperty = () => {
        _this.$openModal(<DoclistItemPropertyDetailInfo/>,{
            title: '属性配置列表',
            width: '50%',
            defaultButton: true,
            doclistCode: props.doclistCode,
            itemId: props.itemId,
            id: 'abcd',
            onOk: (modal, compnent, btn) => {
                compnent.save((error, res) => {
                    if (!error) {
                        _this.volist.refresh();
                        modal.close();
                    }
                })
            }
        });
    }

    const modifyProperty = () => {
        const selectedRow = _this.volist.getSelectedRow();
        if (!selectedRow) {
            _this.$Message.error('请选择一条记录');
            return;
        }
        _this.$openModal(<DoclistItemPropertyDetailInfo id={selectedRow.id}/>,{
            title: '属性配置列表',
            width: '50%',
            defaultButton: true,
            doclistCode: props.doclistCode,
            itemId: props.itemId,
            id: 'abcd',
            onOk: (modal, compnent, btn) => {
                compnent.save((error, res) => {
                    if (!error) {
                        _this.volist.refresh();
                        modal.close();
                    }
                })
            }
        });
    }

    const deleteRow = () => {
        const selectedRow = _this.volist.getSelectedRow();
        if (!selectedRow) {
            _this.$Message.error('请选择一条记录');
            return;
        }
        _this.volist.deleteRow(selectedRow)
            .then(() => {
                _this.volist.refresh();
            })
    }

    const dataReady = (volist) => {
        _this.volist = volist;
        const dictItems = _this.volist.getColumnDict("procDefKey");
        _this.volist.setColumnTemplate('nonAllowUploadTaskDefKey', (text, record, index) => {
            const options = dictItems.find((item) => item.code === record.procDefKey)&&dictItems.find((item) => item.code === record.procDefKey)['children']
            return  <SelectMulti options={options}
                                 readOnly={true}
                                 reading={true}
                                 value={record.nonAllowUploadTaskDefKey}
                                 isTable={true}/>
        })
        _this.volist.setColumnTemplate('nonAllowDeleteTaskDefKey', (text, record, index) => {
            const options =dictItems.find((item) => item.code === record.procDefKey)&& dictItems.find((item) => item.code === record.procDefKey)['children']
            return <SelectMulti options={options}
                                 readOnly={true}
                                 reading={true}

                                 value={record.nonAllowDeleteTaskDefKey}
                                 isTable={true}/>
        })
    }

    const _render = () => {
        return (
            <DataTable
                dataFormId="configuration-DoclistItemPropertyList"
                params={{doclistCode: _this.doclistCode, itemId: props.itemId}}
                formReady= {formReady}
                dataReady= {dataReady}
            />
        )
    }

</script>

<template>
    <component :is="_render"/>
</template>

<style lang="less">

</style>