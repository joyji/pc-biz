<script lang="jsx" setup>

    import {DataTable} from "@amix/components";
    
    import EnterpriseRefContractList from "./EnterpriseRefContractList.vue";
    let _this  = getCurrentInstance().proxy;

    const props = defineProps({
        custId: String
    })

    const formReady = (table) => {
        _this.table = table;
        _this.table.addButton([{
            name: '查看合同',
            type: 'primary',
            onClick: viewContract
        }])

        _this.table.setColumnTemplate("projNo",(text, record, index) => {
            return (
                <A onClick={()=>{
                     _this.$rest.post(`/credit/checkToDetailAuth/${record.projNo}`, {},undefined,'pre').then(res =>{
                        if(res && res.data){
                          const workflowTask = {
                            // 写死这个参数是为了在项目台账查看项目详情时能默认展示信审信息和评审记录表信息
                            taskDefKey : "manageCreditFlowXXXX"
                          };
                          _this.$rest.get(`/credit/getProcId/${record.projNo}`, {},undefined,'pre').then(res =>{
                            _this.$flexTabs.open('项目详情', 'Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/ProjectDetail', {
                              projManageId: record.projManageId,
                              projNo:record.projNo,
                              procId: res,
                              workflowTask : workflowTask,
                              readOnly: true
                            })
                          });
                        }else{
                            _this.$Message.error('未拥有权限！')
                        }
                    })
                }}>{text}</A>
            )
        })
    }

    const viewContract = () => {
        const row = _this.table.getSelectedRow();
        if (!row || row.length === 0) {
            _this.$Message.error("请选择一条记录!");
            return;
        }
       _this.modal =  _this.$openModal(<EnterpriseRefContractList projNo = {row.projNo} close={()=>_this.modal.close()}/> , {
            defaultButton: false
        });
    }

    const _render = () => {
        return (
            <DataTable
                dataFormId="cust-EnterpriseRefProjectInfo"
                formReady= {formReady}
                params={{custId:props.custId}}
                // hideAdBtn = {true}
                contextPath={'cust'}
            />
        )
    }

</script>

<template>
    <component :is = "_render" />
</template>

<style scoped lang="less">

</style>