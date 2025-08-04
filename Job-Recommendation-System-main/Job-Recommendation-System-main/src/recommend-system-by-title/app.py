import streamlit as st
import pandas as pd
import pickle
import os

df = pickle.load(open(r'C:\internproject\internproject\Job-Recommendation-System-main\Job-Recommendation-System-main\src\recommend-system-by-title\df.pkl','rb'))
similarity = pickle.load(open(r'C:\internproject\internproject\Job-Recommendation-System-main\Job-Recommendation-System-main\src\recommend-system-by-title\similarity.pkl','rb'))

def recommendation(title):
    idx = df[df['Title']==title].index[0]
    idx = df.index.get_loc(idx)
    distances= sorted(list(enumerate(similarity[idx])),reverse=True,key=lambda x:x[1])[1:20]

    jobs = []
    for i in distances:
        jobs.append(df.iloc[i[0]].Title)

    return jobs
# web app
st.title('Job Recommendation system')
title = st.selectbox('search job',df['Title'])

jobs = recommendation(title)

if jobs:
    st.write(jobs)