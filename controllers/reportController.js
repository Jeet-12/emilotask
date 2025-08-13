const Report = require('../models/Report');
const ErrorResponse = require('../utils/ErrorResponse');
const { logAction } = require('../utils/logger');

exports.getReports = async (req, res, next) => {
  try {
   
    const queryObj = {};
    

    if (req.query.startDate || req.query.endDate) {
      queryObj.finalizedAt = {};
      
      if (req.query.startDate) {
        queryObj.finalizedAt.$gte = new Date(req.query.startDate);
      }
      
      if (req.query.endDate) {
        const endDate = new Date(req.query.endDate);
        endDate.setHours(23, 59, 59, 999); 
        queryObj.finalizedAt.$lte = endDate;
      }
    }
    
    // Handle other query parameters
    const queryStr = JSON.stringify({ ...req.query });
    const parsedQuery = JSON.parse(queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`));
    
    delete parsedQuery.startDate;
    delete parsedQuery.endDate;
 
    const finalQuery = { ...queryObj, ...parsedQuery };
    
    let query = Report.find(finalQuery)
      .populate('user', 'username email')
      .populate('accountApprover', 'username')
      .populate('adminApprover', 'username')
      .populate('claim');

    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-finalizedAt');
    }

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const startIndex = (page - 1) * limit;

    const total = await Report.countDocuments(finalQuery);

    const reports = await query.skip(startIndex).limit(limit);

    const pagination = {};
    if (startIndex + limit < total) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }

    res.status(200).json({
      success: true,
      count: reports.length,
      total, 
      pagination,
      data: reports
    });
  } catch (err) {
    next(err);
  }
};

exports.getReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('user', 'username email')
      .populate('accountApprover', 'username')
      .populate('adminApprover', 'username')
      .populate('claim');

    if (!report) {
      return next(new ErrorResponse(`Report not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: report
    });
  } catch (err) {
    next(err);
  }
};

exports.exportReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('user', 'username email')
      .populate('accountApprover', 'username')
      .populate('adminApprover', 'username')
      .populate('claim');

    if (!report) {
      return next(new ErrorResponse(`Report not found with id of ${req.params.id}`, 404));
    }

    // Generate CSV
    const csvData = [
      ['Report ID', report._id],
      ['User', report.user.username],
      ['Finalized At', report.finalizedAt],
      ['Approved Amount', report.approvedAmount],
      ['Total Deductions', report.totalDeductions],
      ['Account Approver', report.accountApprover?.username || 'N/A'],
      ['Admin Approver', report.adminApprover?.username || 'N/A']
    ];

    const csv = csvData.map(row => row.join(',')).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=report-${report._id}.csv`);

    logAction('report_exported', req.user.id, { reportId: report._id });

    res.status(200).end(csv);
  } catch (err) {
    next(err);
  }
};