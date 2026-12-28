import React, { useState, useEffect } from 'react';
import { Box, ThemeProvider, Grid, CircularProgress, Button } from '@mui/material';
import './App.css';
import theme from "./theme";
import HeaderJob from "./HeaderJob";
import SearchBar from './SearchBar';
import JobCard from './Job/JobCard';
import { Close as CloseIcon } from '@mui/icons-material'; 
import ViewJobModel from './Job/ViewJobModel'; 
import Header from '../Login/Header';
const App = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customSearch, setCustomSearch] = useState(false);
  const [viewJob, setViewJob] = useState({});

  // The retired provider integration exposed a client credential.
  // Keep this historical view usable without sending authenticated requests.
  const fetchJobs = async () => {
    setJobs([]);
    setCustomSearch(false);
    setLoading(false);
  };
  const fetchJobsCustom = async () => {
    setJobs([]);
    setCustomSearch(true);
    setLoading(false);
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleCloseModal = () => {
    setViewJob({});
  };

  return (
    <ThemeProvider theme={theme}>
      <Header/>
      <HeaderJob />
      <ViewJobModel job={viewJob} closeModal={handleCloseModal} /> 
      <Box mb={3}>
        <Grid container justifyContent="center">
          <Grid item xs={10}>
            <p role="status">The historical job-provider integration is retired. Use Portfolio Builder Studio to compare your own job posting.</p>
            <SearchBar fetchJobsCustom={fetchJobsCustom} /> 
            {loading ? (
              <Box display="flex" justifyContent="center"><CircularProgress /></Box>
            ) : (
              <>
                {customSearch && (
                  <Box display="flex" justifyContent="flex-end">
                    <Button color='secondary' onClick={fetchJobs}><CloseIcon size={20}/>Custom Search</Button>
                  </Box>
                )}
                {jobs.map(job => <JobCard open={() => setViewJob(job)} key={job.id} {...job} />)}
              </>
            )}
          </Grid>
        </Grid>
      </Box>
    </ThemeProvider>
  );
};

export default App;
