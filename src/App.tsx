/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import WritingLab from './components/WritingLab';
import SpeakingLab from './components/SpeakingLab';
import LogTable from './components/LogTable';
import Vocabulary from './components/Vocabulary';

import ExamRecords from './components/ExamRecords';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'writing':
        return <WritingLab />;
      case 'speaking':
        return <SpeakingLab />;
      case 'reading':
        return <LogTable module="Reading" />;
      case 'listening':
        return <LogTable module="Listening" />;
      case 'exam-record':
        return <ExamRecords />;
      case 'vocab':
        return <Vocabulary />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </Layout>
  );
}

