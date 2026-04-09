<script setup lang="jsx">
import { useAppStore } from '@/stores/app'

let _this  = getCurrentInstance().proxy;
const { _prefix } = inject('GLOBAL_CONFIG', {})
const store = useAppStore()
    const props = defineProps({
        showNavChildren:Function,
        menuItem:Object,
        style:Object,
        menuClick:Function,
        navmenu:Array,
    })

    const navmenuTitle = (navmenu,prefix) => {
        return(
			navmenu&&navmenu.map((item)=>{
				return(
					<div class={`${prefix}-navchildren-menu`} key={item.id}>
						<div class={`${prefix}-navchildren-menu-title`}
							onMouseenter={(e)=>!item.children&&handleMouseE(e)}
							onMouseleave={(e)=>!item.children&&handleMouseL(e)}
							style={{cursor:item.children?'default':'poiner',borderBottom:`0.5px solid ${store.themeColor}`}}
							onClick={(e)=>{!item.children&&props.menuClick(item);}}>
							{item.name}
						</div>
						{item.children&&navmenuContent(item.children,prefix)}
					</div>
				);
			})
		);
    }

    const navmenuContent = (navchildren,prefix) => {
		return (
			<ul class={`${prefix}-navchildren-menu-content`}>
				{
					navchildren.map((item)=>{
						if(item.children){
							navmenuTitle(item.children);
						}else{
							return(
								item.url?<li
									onMouseenter={(e)=>handleMouseE(e)}
									onMouseleave={(e)=>handleMouseL(e)}
									class={`${prefix}-navchildren-menu-content-item`}
									key={item.id}
									onClick={()=>props.menuClick(item)}
								>{item.name}</li>:
									<li
										class={`${prefix}-navchildren-menu-content-item`}
										key={item.id}
										onClick={()=>props.menuClick(item)}
										style={{color:'rgba(0, 0, 0, 0.25)',cursor:'not-allowed'}}
									>{item.name}</li>
							);
						}
					})
				}
			</ul>
		);
	};

    const handleMouseE = (e)=>{
		e.target.style.color = store.themeColor;
	};

	const handleMouseL = (e) => {
		e.target.style.color = 'rgba(0, 0, 0, 0.65)';
	};
    const mouseEnter = (menuItem) => {
        menuItem.style.background = store.themeColor;
    }
    const mouseLeave = (menuItem) => {
        props.showNavChildren(false,null);
		menuItem.style.background = 'white';
    }
    const render = () => {
        return (
			<div
				ref={_this.nav} style={props.style}
				class={`${_prefix}-navchildren`}
				onMouseleave={()=>{mouseLeave(props.menuItem);}}
				onMouseenter={()=>{mouseEnter(props.menuItem);}}
			>
				{navmenuTitle(props.navmenu,_prefix)}
			</div>
		);
    }
</script>
<template>
    <component :is="render"/>
</template>
<style lang='less'>
@import url('./style/navChildren.less');
</style>
