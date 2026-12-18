"""Launch with python -m streamlit run dashboard/app.py."""
from pathlib import Path
from shutil import copyfile

import plotly
import streamlit as st
import streamlit.components.v1 as components

from model import fit_demo, payload, predict, read_data

st.set_page_config(page_title="Honda Insights · DS111", page_icon="🚙",
                   layout="wide", initial_sidebar_state="collapsed")
st.markdown("""<style>
header[data-testid="stHeader"],[data-testid="stToolbar"],#MainMenu,footer {display:none}
.stApp,body {background:#0b1016}
.stMainBlockContainer, .block-container {padding:0!important;max-width:none!important}
[data-testid="stVerticalBlock"] {gap:0!important}
iframe[title*="honda_insights"] {display:block;width:100%;height:100dvh!important;border:0}
[data-testid="stElementContainer"] {opacity:1!important}
</style>""", unsafe_allow_html=True)

ui = Path(__file__).with_name("ui")
vendor = Path(plotly.__file__).parent / "package_data/plotly.min.js"
bundle = ui / "plotly.min.js"
if not bundle.exists() or bundle.stat().st_size != vendor.stat().st_size:
    copyfile(vendor, bundle)
view = components.declare_component("honda_insights", path=str(ui))


@st.cache_resource(show_spinner=False)
def prepare():
    frame, metrics, ablation = read_data()
    return frame, fit_demo(frame, metrics), payload(frame, metrics, ablation)


data, estimator, content = prepare()
last = st.session_state.get("result", {})
request = view(content=content, response=last, key="honda", default=None)
if request and request.get("id") != last.get("id"):
    try:
        value = predict(estimator, data, request["car"])
        result = {"id": request["id"], "price": value}
    except (KeyError, TypeError, ValueError) as exc:
        result = {"id": request.get("id"), "error": str(exc)}
    st.session_state.result = result
    st.rerun()
