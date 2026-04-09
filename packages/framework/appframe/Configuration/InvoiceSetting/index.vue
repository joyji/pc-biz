<script lang="jsx" setup>

    
    import {DataTable} from "@amix/components";
    import InvoiceSettingAndDetailComposite from "./InvoiceSettingAndDetailComposite.vue";

    let _this  = getCurrentInstance().proxy;


    const formReady = (volist) => {
        _this.volist = volist;
        // if(_this.$cache.getUser().code==='zhaolong'){
            _this.volist.addButton([
            {
                name: '新增',
                type: 'primary',
                onClick: add
            },
            {
                name: '修改',
                type: 'primary',
                onClick: modify
            },
            {
                name: '删除',
                type: 'danger',
                onClick: deleteRow
            },
            {
                name: '启用/停用',
                type: 'primary',
                onClick: switchStatus
            }
        ])
        // }
        
    }

    const add = () => {
        _this.$openModal( <InvoiceSettingAndDetailComposite param = {{operation: 'add'}}/>, {
            title: '开票信息设置',
            height: '70%',
            defaultButton: true,
            onOk: (modal, component, btn) => {
                component.saveInvoiceSettingDetailInfo((error, res) => {
                    if (error) {
                        _this.$Message.error('保存失败');
                        return;
                    }
                    _this.volist.refresh();
                    modal.close();
                    btn.setLoading(false);
                })
            }
        })
    }

    const modify = () => {
        const row = _this.volist.getSelectedRow();
        if (!row) {
            _this.$Message.error('请选择一条记录');
            return;
        }

        _this.$openModal( <InvoiceSettingAndDetailComposite param = {{operation: 'modify', settingId: row.settingId}}/>, {
            title: '开票信息设置',
            height: '70%',
            width:'80%',
            defaultButton: true,
            onOk: (modal, component, btn) => {
                component.saveInvoiceSettingDetailInfo((error, res) => {
                    if (error) {
                        _this.$Message.error('保存失败');
                        return;
                    }
                    _this.volist.refresh();
                    modal.close();
                    btn.setLoading(false);
                })
            }
        })
    }
    
    const deleteRow = () => {
        const selectedRow = _this.volist.getSelectedRow();
        if (!selectedRow) {
            _this.$Message.error('请选择一条记录');
            return;
        }

        if (selectedRow.status !== '0') {
            _this.$Message.error('仅可删除状态为[未启用]的开票规则设置');
            return;
        }

        _this.$Modal.confirm({
            title: '删除确认',
            content: `您确定删除吗？删除后数据不可恢复！`,
            okText: '确定',
            cancelText: '取消',
            onOk: () => {
                _this.volist.deleteRow(selectedRow)
                    .then(() => {
                        _this.volist.refresh();
                    });
            }
        });
    }

    const switchStatus = () => {
        const selectedRow = _this.volist.getSelectedRow();
        if (!selectedRow) {
            _this.$Message.error('请选择一条记录');
            return;
        }

        _this.volist.invoke('switchStatus', selectedRow)
            .then((response) => {
                _this.volist.refresh();
            });
    }

    const _render = () => {
        return (
            <DataTable
                dataFormId="configuration-InvoiceSettingList"
                formReady={formReady}
                autoScroll={true}
            />
        )
    }

</script>

<template>
    <component :is = "_render" />
</template>

<style lang="less">

</style>