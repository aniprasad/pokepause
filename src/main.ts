import { mount } from 'svelte'
import '@fontsource/bangers/latin-400.css'
import '@fontsource/lilita-one/latin-400.css'
import '@fontsource-variable/nunito'
import './style.css'
import App from './App.svelte'

const target = document.getElementById('app')
if (!target) throw new Error('The game needs an app container.')

mount(App, { target })
