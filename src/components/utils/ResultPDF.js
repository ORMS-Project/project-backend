import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';

// Create styles
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: 30,
  },
  header: {
    marginBottom: 20,
    borderBottom: '2 solid #4e73df',
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    textAlign: 'center',
    color: '#4e73df',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    marginBottom: 5,
  },
  section: {
    margin: 10,
    padding: 10,
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    borderBottomStyle: 'solid',
    alignItems: 'center',
    paddingVertical: 5,
  },
  cell: {
    flex: 1,
    fontSize: 10,
    paddingHorizontal: 4,
  },
  headerCell: {
    flex: 1,
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 4,
    backgroundColor: '#f8f9fa',
  },
  summary: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 5,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  summaryValue: {
    fontSize: 12,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    right: 30,
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
    borderTop: '1 solid #eee',
    paddingTop: 10,
  },
});

const ResultPDF = ({ data }) => {
  const {
    student,
    semester,
    year,
    department,
    branch,
    marks,
    totalMarks,
    percentage,
    cgpa,
    resultStatus,
    publishedDate,
    teacher,
    approvedBy,
    generatedDate
  } = data;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>POLYTECHNIC RESULT</Text>
          <Text style={styles.subtitle}>Academic Year {year}</Text>
          <Text style={styles.subtitle}>Semester {semester}</Text>
        </View>

        {/* Student Information */}
        <View style={styles.section}>
          <Text style={{ fontSize: 14, marginBottom: 10, fontWeight: 'bold' }}>
            Student Information
          </Text>
          <View style={styles.row}>
            <Text style={{ width: '30%', fontSize: 10 }}>Name:</Text>
            <Text style={{ width: '70%', fontSize: 10 }}>{student.fullName}</Text>
          </View>
          <View style={styles.row}>
            <Text style={{ width: '30%', fontSize: 10 }}>Roll Number:</Text>
            <Text style={{ width: '70%', fontSize: 10 }}>{student.rollNumber}</Text>
          </View>
          <View style={styles.row}>
            <Text style={{ width: '30%', fontSize: 10 }}>Department:</Text>
            <Text style={{ width: '70%', fontSize: 10 }}>{department}</Text>
          </View>
          <View style={styles.row}>
            <Text style={{ width: '30%', fontSize: 10 }}>Branch:</Text>
            <Text style={{ width: '70%', fontSize: 10 }}>{branch}</Text>
          </View>
        </View>

        {/* Marks Table */}
        <View style={styles.section}>
          <Text style={{ fontSize: 14, marginBottom: 10, fontWeight: 'bold' }}>
            Subject-wise Marks
          </Text>
          
          {/* Table Header */}
          <View style={[styles.row, { backgroundColor: '#f8f9fa' }]}>
            <Text style={[styles.headerCell, { flex: 2 }]}>Subject</Text>
            <Text style={styles.headerCell}>Code</Text>
            <Text style={styles.headerCell}>Internal</Text>
            <Text style={styles.headerCell}>Final</Text>
            <Text style={styles.headerCell}>Total</Text>
            <Text style={styles.headerCell}>Grade</Text>
            <Text style={styles.headerCell}>Credits</Text>
          </View>

          {/* Table Rows */}
          {marks.map((mark, index) => (
            <View key={index} style={styles.row}>
              <Text style={[styles.cell, { flex: 2 }]}>{mark.subject}</Text>
              <Text style={styles.cell}>{mark.subjectCode}</Text>
              <Text style={styles.cell}>{mark.internalMarks}</Text>
              <Text style={styles.cell}>{mark.finalMarks}</Text>
              <Text style={styles.cell}>{mark.totalMarks}</Text>
              <Text style={styles.cell}>{mark.grade}</Text>
              <Text style={styles.cell}>{mark.credits}</Text>
            </View>
          ))}

          {/* Table Footer */}
          <View style={[styles.row, { backgroundColor: '#f8f9fa', marginTop: 10 }]}>
            <Text style={[styles.cell, { flex: 2, fontWeight: 'bold' }]}>Total</Text>
            <Text style={styles.cell}></Text>
            <Text style={styles.cell}></Text>
            <Text style={styles.cell}></Text>
            <Text style={[styles.cell, { fontWeight: 'bold' }]}>{totalMarks}</Text>
            <Text style={styles.cell}></Text>
            <Text style={styles.cell}>
              {marks.reduce((sum, mark) => sum + (mark.credits || 0), 0)}
            </Text>
          </View>
        </View>

        {/* Result Summary */}
        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Marks:</Text>
            <Text style={styles.summaryValue}>{totalMarks}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Percentage:</Text>
            <Text style={styles.summaryValue}>{percentage?.toFixed(2)}%</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>CGPA:</Text>
            <Text style={styles.summaryValue}>{cgpa}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Result Status:</Text>
            <Text style={styles.summaryValue}>
              {resultStatus.charAt(0).toUpperCase() + resultStatus.slice(1)}
            </Text>
          </View>
        </View>

        {/* Signatures */}
        <View style={{ marginTop: 30, flexDirection: 'row', justifyContent: 'space-between' }}>
          <View style={{ width: '40%' }}>
            <Text style={{ fontSize: 10, marginBottom: 20 }}>Teacher: {teacher?.fullName}</Text>
            <Text style={{ fontSize: 10, borderTop: '1 solid #000', width: '80%', paddingTop: 5 }}>
              Signature
            </Text>
          </View>
          {approvedBy && (
            <View style={{ width: '40%', textAlign: 'right' }}>
              <Text style={{ fontSize: 10, marginBottom: 20 }}>Approved By: {approvedBy.fullName}</Text>
              <Text style={{ fontSize: 10, borderTop: '1 solid #000', width: '80%', paddingTop: 5, marginLeft: 'auto' }}>
                Signature
              </Text>
            </View>
          )}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>
            Generated on: {new Date(generatedDate).toLocaleDateString()} | 
            Published on: {publishedDate ? new Date(publishedDate).toLocaleDateString() : 'N/A'} | 
            This is a computer generated document and does not require signature.
          </Text>
        </View>
      </Page>
    </Document>
  );
};

export default ResultPDF;