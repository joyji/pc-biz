<!--
 * @Author: rhuang
 * @Date: 2022-02-08 15:26:40
 * @LastEditTime: 2023-12-04 09:15:34
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: 
-->
# roface-vue
本项目基于 vue3.2+webpack5.x+antv3.x+vue-router4.x搭建

# 版本说明
vue框架1.0版本基于roface2.6.1分支开发
## defineProps type
String
Number
Boolean
Array
Object
Date
Function
Symbol

## unplugin-auto-import 自动引入生命周期

## vue3.x setup中无this

## provide 和inject
provide 数据不是响应式的，需要用computed包裹
https://v3.cn.vuejs.org/guide/component-provide-inject.html#%E5%A4%84%E7%90%86%E5%93%8D%E5%BA%94%E6%80%A7
## 路由设置修改
由于目前路由设置修改，需先请求到所有menu，否则页面会无法显示


## antv 用的class 不是className

onMouseover
onMouseout




## compose 如果openmodal的话会获取不到provide的值


## openmodal 需要调用组件方法或属性需要 在调用的组件中使用defineExpose
## slot jsx _this.$slots.default()


## nextTick

## useAttrs 获取所有props


todo
## tab刷新问题

## 路由设计问题
不在后端存储的路由如何打开


## vue 函数式组件

## props 校验 type default validator required



## attrs 和slots 不是响应式


## slots 子组件定义父组件可用

要使 item 在父级提供的插槽内容上可用，我们可以添加一个 <slot> 元素并将其作为一个 attribute 绑定：

<ul>
  <li v-for="( item, index ) in items">
    <slot :item="item"></slot>
  </li>
</ul>
可以根据自己的需要将任意数量的 attribute 绑定到 slot 上：

<ul>
  <li v-for="( item, index ) in items">
    <slot :item="item" :index="index" :another-attribute="anotherAttribute"></slot>
  </li>
</ul>
绑定在 <slot> 元素上的 attribute 被称为插槽 prop。现在，在父级作用域中，我们可以使用带值的 v-slot 来定义我们提供的插槽 prop 的名字：

<todo-list>
  <template v-slot:default="slotProps">
    <i class="fas Icon-Form-Select-Multiple-Nomal"></i>
    <span class="green">{{ slotProps.item }}</span>
  </template>
</todo-list>


## 热更新有时不更新，有时会刷新浏览器有时不会，为什么？

## 注意setup 命名空间问题


## 注意props传递jsx 参考table footer

## 注意 this 不能用getcurrentInstance 的ctx 代替。 ctx 在生产环节下是获取不到


## 注意 使用defineProps中的数据 若传入对象中 会失去响应 参考 editable组件

## 注意控制台中的warning，组件不引入页面不会报错，依旧可以显示

# 注意：（严重）antdv table 表格在大数据情况下效果极差，会造成页面卡顿，二期可以考虑虚拟列表


## datatable customRender 改成render 最后调用使用customRender

## info组件实现与react不同之处
---
* 表单数据收集不同，vue中通过设置响应式对象formState来进行表单数据的收集，在info初始化的时候，将表单项数据动态添加到formSate中，并传递setFormState方法来更新值的变化
* 校验方式不同，vue中使用Form.useForm来实现校验
* setData和setValue实现方式不同，antdv中Form组件没有setFieldsValue方法，所以通过更新formState的值来实现setData,setValue;

## 注意 reactive 中使用defineProps中的值时，需要加上watch监听props值变化，不然会获取不到新的props值
这是因为reactive定义的时候会拿到defineProps中用到的值，形成一个新的响应式对象，与defineProps定义的响应式对象失去联系（仅是值传递，不是引用传递）



## proxy ctx 代替this 有问题
ctx在生产环境无法显示，故使用proxy代替，但是使用defineprops定义的属性也会放到proxy中，故需要保证使用proxy定义的属性不能与defineprops中定义的属性重名，否则会报错



## 注意：vue是单文件组件，所以不支持一个文件中写多个组件，参考collapse panel


## 注意watch 在一开始也会触发，不能直接将watch 替换成更新时的生命周期


## 路由超2000字跳转出现问题



## 注意 jsx 样式中不能直接width:200（这是react中的语法）,应该是width:'200px'



## 注意 ant-theme-generator 中引入的是antd 的不是ant-design-vue 需要手动修改

## ant-design-vue Form组件无onValuesChange事件，需要watch实现

## style中数字不生效，需转成字符串 如 style={{height: 36}} 改为 style={{height: '36px'}}

## className不生效，需要修改为class

## 组件定义方式
js文件格式编译报错，保持.jsx
   ```javascript
// MyComponent.jsx
import { defineComponent } from 'vue';
import { Button } from 'ant-design-vue'

export default defineComponent({
	name: 'MyComponent',
	setup() {
		// 在 setup 函数中可以进行组件的初始化和响应式数据的定义
		// 返回的数据和方法可以在模板中使用
		return {
			message: 'Hello, Vue 3!'
		};
	},
	render() {
		// 使用 JSX 语法来定义组件的模板
		return (
			<div>
				<Button>{this.message}</Button>
			</div>
		);
	}
});

```

## prefix 前缀无需从props中传递，通过inject获取
```javascript
const { _prefix } = inject('GLOBAL_CONFIG', {})
```
## openModal弹窗通过createApp创建，缺少全局基础配置
尝试createVNode，发现内部组件也无法通过this获取全局基础配置
修改为使用configApp将创建的app再绑定一遍
要么不支持openModal使用方式
有没有更好的方法？

## openModal弹窗内组件要手动引入，如何解决？
如/Configuration/Landmark 业务配置-里程碑页面 新增弹窗

## flexTabs已挂载到全局属性中， 使用方法 _this.$flexTabs.open

## openLoading、closeLoading已挂载到全局属性中， 使用方法_this.openLoading, _this.closeLoading

## React 中的 诸如onMouseEnter事件 在Vue中 应写为 onMouseenter

## ant design vue Upload 组件 事件 OnChange 应改为 change , onPreview -> preview, onDownload -> download, onDrop -> drop, onReject -> reject, onRemove -> remove

## 图标库更新说明：（1） 替换packages/components/icon/iconfont.js文件 （2）替换packages/components/icon/iconInfo.js（案例系统图标库以及项目内部图标库展示） （3）图标地址——阿里矢量图标库  https://www.iconfont.cn/manage/index?spm=a313x.search_index.i3.22.36733a81433QBz&manage_type=myprojects&projectId=2268313

## 版本
- node , v18.20.3
- pnpm , 9.2.0