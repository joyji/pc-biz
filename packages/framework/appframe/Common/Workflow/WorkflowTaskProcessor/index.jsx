/*
 * @Author: rhuang
 * @Date: 2022-04-07 15:34:58
 * @LastEditTime: 2022-05-10 14:50:30
 * @LastEditors: rhuang
 * @Description: WorkflowTaskProcessor
 */
import DefaultProcessor from './defaultProcessor'
import ProcInstProcessor  from "./ProcInstProcessor.vue";
import * as TaskResolve from '../TaskProcess/TaskResolve'

window.TaskResolve = TaskResolve // 防止eval函数报错

const WorkflowTaskProcessor = (props) => {
	const {isProcInst = false} = props
	return isProcInst  ? <ProcInstProcessor {...props}/> : <DefaultProcessor {...props}/>
}

export default WorkflowTaskProcessor
