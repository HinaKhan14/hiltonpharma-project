import React, { useState, useEffect } from "react";
import "./booth-details.css";
import { styled } from "@mui/material/styles";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import FormGroup from "@mui/material/FormGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import TableModal from "../../table-modal/table-modal";
import axios from "axios";
import DeleteIcon from '@mui/icons-material/Delete';
import TableComments from "../table-comments/table-comments";
import Papa from "papaparse";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";

const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        backgroundColor: theme.palette.common.black,
        color: theme.palette.common.white,
    },
    [`&.${tableCellClasses.body}`]: {
        fontSize: 14,
    },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
    "&:nth-of-type(odd)": {
        backgroundColor: theme.palette.action.hover,
    },
    "&:last-child td, &:last-child th": {
        border: 0,
    },
}));

export default function BoothDetails({ id, selectedDate }) {
    const [data, setData] = useState([]);
    const [boothData, setBoothData] = useState([]);
    const [switchStart, setSwitchStart] = useState({});
    const [switchEnd, setSwitchEnd] = useState({});
    const [tableState, setTableState] = useState({});
    const [activeStart, setActiveStart] = useState(null); // tracks which row has active start
    const [user, setUser] = useState(null);

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmType, setConfirmType] = useState(null); // "start" | "end"
    const [selectedRowId, setSelectedRowId] = useState(null);
    const [switchPause, setSwitchPause] = useState({});
    const [pauseState, setPauseState] = useState({});
    const [pauseDialogOpen, setPauseDialogOpen] = useState(false);
    const [pauseReason, setPauseReason] = useState("");
    const [pauseRowId, setPauseRowId] = useState(null);
    const [pauseReasons, setPauseReasons] = useState({});
    const [reasonOpen, setReasonOpen] = useState(false);
    const [selectedReason, setSelectedReason] = useState("");
    const [downloadOpen, setDownloadOpen] = useState(false);
    const [selectedMonth, setSelectedMonth] = useState("");
    const [selectedYear, setSelectedYear] = useState("");

    useEffect(() => {
        axios.get(`${process.env.REACT_APP_API_URL}/api/sheet-data`)
            .then(res => setData(res.data))
            .catch(err => console.error(err));
    }, []);

    useEffect(() => {
        fetchBoothData();
    }, []);

    useEffect(() => {
        fetchBoothData();
    }, [selectedDate]);

    useEffect(() => {
        const userData = JSON.parse(localStorage.getItem("user"));
        setUser(userData);
    }, []);


    const handleDelete = async (rowId) => {
        if (!window.confirm("Are you sure you want to delete this row?")) return;

        try {
            await axios.delete(`${process.env.REACT_APP_API_URL}/api/delete-booth-row/${rowId}`);
            fetchBoothData(); // refresh table
        } catch (err) {
            console.error(err);
        }
    };
    const handleCSVUpload = (e) => {
        console.log("FILE INPUT TRIGGERED");
        const file = e.target.files[0];
        console.log(file);
        if (!file) return;

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: async (result) => {
                try {
                    await axios.post(`${process.env.REACT_APP_API_URL}/api/upload-booth-csv`, {
                        boothId: id,
                        rows: result.data
                    });

                    fetchBoothData(); // refresh table
                    alert("CSV uploaded successfully");
                } catch (err) {
                    console.error(err);
                    alert("CSV upload failed");
                }
            }
        });
    };

    const fetchBoothData = () => {
        axios.get(`${process.env.REACT_APP_API_URL}/api/get-booth-data/${id}`, {
            params: {
                date: selectedDate.toISOString().split("T")[0]
            }
        })
            .then((res) => {
                setBoothData(res.data);

                const startStates = {};
                const endStates = {};
                const pauseStates = {};   // ✅ ADD
                const table = {};
                const pauseTable = {};    // ✅ ADD

                res.data.forEach(row => {
                    pauseStates[row._id] = !!row.pauseStart;
                    pauseReasons[row._id] = row.pauseReason || "";
                    pauseTable[row._id] = {
                        pauseStart: row.pauseStart ?? "",
                        totalPaused: row.totalPaused ?? 0
                    };
                    startStates[row._id] = row.startTime !== "";
                    endStates[row._id] = row.endTime !== "";

                    table[row._id] = {
                        start: row.startTime || null,
                        end: row.endTime || null,
                        totalTime: row.TotalTime || null
                    };

                    if (row.startTime && !row.endTime) {
                        setActiveStart(row._id);
                    }

                });
                setSwitchPause(pauseStates);
                setPauseState(pauseTable);
                setSwitchStart(startStates);
                setSwitchEnd(endStates);
                setTableState(table);
                setPauseReasons(pauseReasons);
            })
            .catch((err) => console.error(err));
    };

    // const handleStartSwitch = async (no) => {
    //     const now = new Date();
    //     const start = now.toLocaleTimeString([], {
    //         hour: "2-digit",
    //         minute: "2-digit"
    //     });

    //     setSwitchStart(prev => ({ ...prev, [no]: true }));
    //     setTableState(prev => ({
    //         ...prev,
    //         [no]: { ...prev[no], start }
    //     }));

    //     setActiveStart(no);

    //     await axios.put(`${process.env.REACT_APP_API_URL}/api/update-start-time`, {
    //         no,
    //         startTime: start
    //     });

    //     fetchBoothData();
    // };
    const handleStartSwitch = (no, value) => {
        if (value) {
            setConfirmType("start");
            setSelectedRowId(no);
            setConfirmOpen(true);
        }
    };


    // const handleEndSwitch = async (no, value) => {
    //     if (value) {
    //         const now = new Date();
    //         const end = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    //         const start = tableState[no].start;
    //         let total = null;
    //         if (start) {
    //             const s = new Date(`2000-01-01 ${start}`);
    //             const e = new Date(`2000-01-01 ${end}`);
    //             total = Math.round((e - s) / 60000);
    //         }

    //         setSwitchEnd(prev => ({ ...prev, [no]: true }));
    //         setTableState(prev => ({
    //             ...prev,
    //             [no]: { ...prev[no], end, totalTime: total }
    //         }));

    //         // Clear activeStart only if this row was the active one
    //         if (activeStart === no) setActiveStart(null);

    //         await axios.put(`${process.env.REACT_APP_API_URL}/api/update-end-time`, {
    //             no,
    //             endTime: end,
    //             totalTime: total
    //         });

    //     } else {
    //         // User unchecked end switch → do NOT enable all start buttons
    //         setSwitchEnd(prev => ({ ...prev, [no]: false }));
    //         setTableState(prev => ({
    //             ...prev,
    //             [no]: { ...prev[no], end: null, totalTime: null }
    //         }));

    //         await axios.put(`${process.env.REACT_APP_API_URL}/api/update-end-time`, {
    //             no,
    //             endTime: "",
    //             totalTime: ""
    //         });
    //     }

    //     fetchBoothData();
    // };
    const handleEndSwitch = (no, value) => {
        if (value) {
            setConfirmType("end");
            setSelectedRowId(no);
            setConfirmOpen(true);
        }
    };
    const handleConfirmYes = async () => {
        const now = new Date();
        const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

        if (confirmType === "start") {
            setSwitchStart(prev => ({ ...prev, [selectedRowId]: true }));
            setTableState(prev => ({
                ...prev,
                [selectedRowId]: { ...prev[selectedRowId], start: time }
            }));

            setActiveStart(selectedRowId);

            await axios.put(`${process.env.REACT_APP_API_URL}/api/update-start-time`, {
                no: selectedRowId,
                startTime: time
            });
        }

        // if (confirmType === "end") {
        //     const start = tableState[selectedRowId]?.start;
        //     let total = null;

        //     if (start) {
        //         const s = new Date(`2000-01-01 ${start}`);
        //         const e = new Date(`2000-01-01 ${time}`);
        //         total = Math.round((e - s) / 60000);
        //     }

        //     setSwitchEnd(prev => ({ ...prev, [selectedRowId]: true }));
        //     setTableState(prev => ({
        //         ...prev,
        //         [selectedRowId]: {
        //             ...prev[selectedRowId],
        //             end: time,
        //             totalTime: total
        //         }
        //     }));

        //     await axios.put(`${process.env.REACT_APP_API_URL}/api/update-end-time`, {
        //         no: selectedRowId,
        //         endTime: time,
        //         totalTime: total
        //     });
        // }
        if (confirmType === "end") {

            const start = tableState[selectedRowId]?.start;

            let total = null;

            if (start) {

                const s = new Date(`2000-01-01 ${start}`);
                const e = new Date(`2000-01-01 ${time}`);

                const rawMinutes = Math.round((e - s) / 60000);

                const paused = pauseState[selectedRowId]?.totalPaused || 0;

                total = rawMinutes - paused;

            }

            setSwitchEnd(prev => ({ ...prev, [selectedRowId]: true }));

            setTableState(prev => ({
                ...prev,
                [selectedRowId]: {
                    ...prev[selectedRowId],
                    end: time,
                    totalTime: total
                }
            }));

            // 🔥 THIS WAS MISSING
            await axios.put(`${process.env.REACT_APP_API_URL}/api/update-end-time`, {
                no: selectedRowId,
                endTime: time,
                totalTime: total
            });

        }
        setConfirmOpen(false);
        setSelectedRowId(null);
        setConfirmType(null);
        fetchBoothData();
    };

    const hoursToMinutes = (hrs) => {
        if (!hrs) return 0;
        return Math.round(parseFloat(hrs) * 60);
    };

    const getDifference = (row) => {
        if (!row.endTime || !row.TotalTime) return null;

        const totalHrsMinutes = hoursToMinutes(row.totalHrs);
        const actualMinutes = row.TotalTime;

        return totalHrsMinutes - actualMinutes;
    };
    const handleBatchChange = async (rowId, value) => {
        console.log("value -->", value)
        try {
            await axios.put(`${process.env.REACT_APP_API_URL}/api/update-batch-number`, {
                id: rowId,
                batchNumber: value
            });

            setBoothData(prev =>
                prev.map(row =>
                    row._id === rowId ? { ...row, batchNumber: value } : row
                )
            );

        } catch (err) {
            console.error(err);
        }
    };

    const handlePauseSwitch = async (rowId, value) => {
        const now = new Date();
        const time = now.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });

        if (value) {
            // ▶️ START PAUSE
            setSwitchPause(prev => ({ ...prev, [rowId]: true }));

            setPauseState(prev => ({
                ...prev,
                [rowId]: {
                    ...prev[rowId],
                    pauseStart: time,
                    pauseEnd: "" // reset end
                }
            }));

            await axios.put(`${process.env.REACT_APP_API_URL}/api/update-pause-time`, {
                id: rowId,
                pauseStart: time,
                pauseEnd: ""
            });

        } else {
            // ⏸️ END PAUSE
            const pauseStart = pauseState[rowId]?.pauseStart;

            if (!pauseStart) return;

            const s = new Date(`2000-01-01 ${pauseStart}`);
            const e = new Date(`2000-01-01 ${time}`);

            const pauseDuration = Math.round((e - s) / 60000); // minutes

            const previousTotal = pauseState[rowId]?.totalPaused || 0;
            const newTotal = previousTotal + pauseDuration;

            setSwitchPause(prev => ({ ...prev, [rowId]: false }));

            setPauseState(prev => ({
                ...prev,
                [rowId]: {
                    pauseStart: "",
                    pauseEnd: time,
                    totalPaused: newTotal
                }
            }));

            // Clear reason indicator
            setPauseReasons(prev => ({
                ...prev,
                [rowId]: ""
            }));

            await axios.put(`${process.env.REACT_APP_API_URL}/api/update-pause-time`, {
                id: rowId,
                pauseStart: "",
                pauseEnd: time,
                totalPaused: newTotal
            });
        }
    };
    const handleDownloadCSV = async () => {
        if (!selectedMonth || !selectedYear) {
            alert("Please select month and year");
            return;
        }

        try {
            const res = await axios.get(
                `${process.env.REACT_APP_API_URL}/api/download-booth-csv`,
                {
                    params: {
                        boothId: id,
                        month: selectedMonth,
                        year: selectedYear
                    }
                }
            );

            const csv = Papa.unparse(res.data);

            const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
            const url = window.URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = url;
            link.setAttribute(
                "download",
                `booth_${id}_${selectedMonth}_${selectedYear}.csv`
            );

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            setDownloadOpen(false);

        } catch (err) {
            console.error(err);
            alert("Download failed");
        }
    };

    return (
        <TableContainer component={Paper} className="table-scroll">
            <Table sx={{ minWidth: 700 }} aria-label="customized table">
                <TableHead>
                    <TableRow>
                        <StyledTableCell>#</StyledTableCell>
                        <StyledTableCell>Material</StyledTableCell>
                        <StyledTableCell>Material Description</StyledTableCell>
                        <StyledTableCell>Batch #</StyledTableCell>
                        <StyledTableCell>S.H</StyledTableCell>
                        <StyledTableCell>P.H</StyledTableCell>
                        <StyledTableCell>T.H</StyledTableCell>
                        <StyledTableCell>Start</StyledTableCell>
                        <StyledTableCell>Pause</StyledTableCell>
                        <StyledTableCell>End</StyledTableCell>
                        <StyledTableCell>Actual Time</StyledTableCell>
                        <StyledTableCell>T.H - A.T</StyledTableCell>
                        <StyledTableCell> </StyledTableCell>
                        <StyledTableCell> </StyledTableCell>
                    </TableRow>
                </TableHead>

                <TableBody>
                    {boothData.map((row, index) => (
                        <StyledTableRow key={row._id}>
                            <StyledTableCell>{index + 1}</StyledTableCell>
                            <StyledTableCell>{row.material}</StyledTableCell>
                            <StyledTableCell>{row.materialDescription}</StyledTableCell>

                            <StyledTableCell>
                                {user?.name === "admin" ? (
                                    row.batchNumber || ""
                                ) : (
                                    <input
                                        type="text"
                                        value={row.batchNumber || ""}
                                        onChange={(e) => handleBatchChange(row._id, e.target.value)}
                                        style={{
                                            width: "90px",
                                            padding: "4px",
                                            border: "1px solid #ccc",
                                            borderRadius: "4px"
                                        }}
                                    />
                                )}
                            </StyledTableCell>
                            <StyledTableCell>{row.setupHrs}</StyledTableCell>
                            <StyledTableCell>{row.processHrs}</StyledTableCell>
                            <StyledTableCell>
                                {hoursToMinutes(row.totalHrs)} mins
                            </StyledTableCell>


                            <StyledTableCell>
                                <FormGroup>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={!!switchStart[row._id]}
                                                onChange={(e) => handleStartSwitch(row._id, e.target.checked)}
                                                disabled={
                                                    user?.name === "admin" ||
                                                    !!switchStart[row._id] ||     // 🔒 cannot turn OFF
                                                    !!switchEnd[row._id]
                                                }
                                            />

                                        }
                                        label={tableState[row._id]?.start || ""}
                                    />
                                </FormGroup>
                            </StyledTableCell>
                            <StyledTableCell>
                                <FormGroup>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={!!switchPause[row._id]}
                                                // onChange={(e) => handlePauseSwitch(row._id, e.target.checked)}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setPauseRowId(row._id);
                                                        setPauseDialogOpen(true);
                                                    } else {
                                                        handlePauseSwitch(row._id, false);
                                                    }
                                                }}
                                                disabled={
                                                    user?.name === "admin" ||
                                                    !switchStart[row._id] ||
                                                    !!switchEnd[row._id]
                                                }
                                            />
                                        }
                                        label={
                                            <div style={{ display: "flex", alignItems: "center" }}>
                                                <span>
                                                    {switchPause[row._id]
                                                        ? pauseState[row._id]?.pauseStart || ""
                                                        : pauseState[row._id]?.totalPaused
                                                            ? `${pauseState[row._id].totalPaused} mins`
                                                            : ""
                                                    }
                                                </span>

                                                {pauseReasons[row._id] && !switchPause[row._id] && (
                                                    <span
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            e.preventDefault();

                                                            setSelectedReason(pauseReasons[row._id]);
                                                            setReasonOpen(true);
                                                        }}
                                                        onMouseDown={(e) => {
                                                            e.stopPropagation();
                                                            e.preventDefault();
                                                        }}
                                                        style={{
                                                            marginLeft: "6px",
                                                            color: "red",
                                                            cursor: "pointer",
                                                            fontWeight: "bold",
                                                            fontSize: "16px"
                                                        }}
                                                    >
                                                        ❗
                                                    </span>
                                                )}
                                            </div>
                                        }
                                    />
                                </FormGroup>
                            </StyledTableCell>
                            <StyledTableCell>
                                <FormGroup>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={!!switchEnd[row._id]}
                                                onChange={(e) => handleEndSwitch(row._id, e.target.checked)}
                                                disabled={
                                                    user?.name === "admin" ||
                                                    !!switchEnd[row._id] ||      // already ended
                                                    !switchStart[row._id] ||     // not started yet
                                                    !!switchPause[row._id]       // 🚫 NEW: disable when pause is ON
                                                }
                                            />

                                        }
                                        label={tableState[row._id]?.end || ""}
                                    />
                                </FormGroup>
                            </StyledTableCell>

                            <StyledTableCell>
                                {tableState[row._id]?.totalTime
                                    ? `${tableState[row._id].totalTime} mins`
                                    : ""}
                            </StyledTableCell>
                            <StyledTableCell>
                                {(() => {
                                    const diff = getDifference(row);
                                    if (diff === null) return "";

                                    return (
                                        <span
                                            style={{
                                                fontWeight: "bold",
                                                color: diff < 0 ? "red" : "green"
                                            }}
                                        >
                                            {diff} mins
                                        </span>
                                    );
                                })()}
                            </StyledTableCell>

                            <StyledTableCell>
                                {user?.name === "admin" ? (
                                    <DeleteIcon
                                        onClick={() => handleDelete(row._id)}
                                        style={{ cursor: "pointer", color: "red" }}
                                    />
                                ) : (
                                    <DeleteIcon
                                        style={{ cursor: "not-allowed", color: "#ccc" }}
                                    />
                                )}
                            </StyledTableCell>

                            <StyledTableCell>
                                <TableComments
                                    rowId={row._id}
                                    existingComment={row.comment}
                                    onSaved={fetchBoothData}
                                />
                            </StyledTableCell>
                        </StyledTableRow>
                    ))}
                </TableBody>

                <TableBody>
                    <StyledTableRow>
                        <StyledTableCell colSpan={12} align="center">
                            <div style={{ margin: "15px auto" }}>
                                {user?.name === "admin" && (
                                    <>
                                        <TableModal
                                            buttonName="Add Data"
                                            data={data}
                                            id={id}
                                            onSuccess={fetchBoothData}
                                        />

                                        <br /><br />

                                        <input
                                            type="file"
                                            accept=".csv"
                                            id="csvUpload"
                                            style={{ display: "none" }}
                                            onChange={handleCSVUpload}
                                        />

                                        <button
                                            className="csv-btn"
                                            onClick={() => document.getElementById("csvUpload").click()}
                                        >
                                            Upload CSV
                                        </button>
                                        <br />
                                        <br />
                                        <button
                                            className="csv-btn"
                                            onClick={() => setDownloadOpen(true)}
                                        >
                                            Download CSV
                                        </button>
                                    </>
                                )}



                            </div>
                        </StyledTableCell>
                        <StyledTableCell></StyledTableCell>
                        <StyledTableCell></StyledTableCell>
                    </StyledTableRow>
                </TableBody>
            </Table>
            <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
                <DialogTitle>Confirmation</DialogTitle>

                <DialogContent>
                    Are you sure you want to
                    <strong>
                        {confirmType === "start" ? " START " : " END "}
                    </strong>
                    this process?
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setConfirmOpen(false)}>No</Button>
                    <Button variant="contained" onClick={handleConfirmYes}>
                        Yes
                    </Button>
                </DialogActions>
            </Dialog>
            <Dialog open={pauseDialogOpen} onClose={() => setPauseDialogOpen(false)}>
                <DialogTitle>Pause Reason</DialogTitle>

                <DialogContent>
                    <textarea
                        placeholder="Enter reason for pause..."
                        value={pauseReason}
                        onChange={(e) => setPauseReason(e.target.value)}
                        style={{
                            width: "100%",
                            height: "80px",
                            marginTop: "10px"
                        }}
                    />
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setPauseDialogOpen(false)}>Cancel</Button>

                    <Button
                        variant="contained"
                        onClick={async () => {

                            await handlePauseSwitch(pauseRowId, true);

                            await axios.put(`${process.env.REACT_APP_API_URL}/api/update-pause-reason`, {
                                id: pauseRowId,
                                pauseReason
                            });

                            setPauseReasons(prev => ({
                                ...prev,
                                [pauseRowId]: pauseReason
                            }));

                            setPauseDialogOpen(false);
                            setPauseReason("");
                        }}
                    >
                        Save
                    </Button>
                </DialogActions>
            </Dialog>
            <Dialog
                open={reasonOpen}
                onClose={() => setReasonOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle style={{ fontWeight: "bold" }}>
                    Pause Reason
                </DialogTitle>

                <DialogContent>
                    <div
                        style={{
                            padding: "15px",
                            background: "#f5f5f5",
                            borderRadius: "6px",
                            fontSize: "15px"
                        }}
                    >
                        {selectedReason}
                    </div>
                </DialogContent>

                <DialogActions>
                    <Button
                        variant="contained"
                        onClick={() => setReasonOpen(false)}
                    >
                        Close
                    </Button>
                </DialogActions>
            </Dialog>
            <Dialog open={downloadOpen} onClose={() => setDownloadOpen(false)}>
                <DialogTitle>Download CSV</DialogTitle>

                <DialogContent style={{ display: "flex", gap: "10px", marginTop: "10px" }}>

                    {/* Month Dropdown */}
                    <select
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        style={{ padding: "8px" }}
                    >
                        <option value="">Select Month</option>
                        {[
                            "01", "02", "03", "04", "05", "06",
                            "07", "08", "09", "10", "11", "12"
                        ].map(m => (
                            <option key={m} value={m}>
                                {m}
                            </option>
                        ))}
                    </select>

                    {/* Year Dropdown */}
                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                        style={{ padding: "8px" }}
                    >
                        <option value="">Select Year</option>
                        {[2020, 2021, 2022, 2023, 2024, 2025, 2026].map(y => (
                            <option key={y} value={y}>
                                {y}
                            </option>
                        ))}
                    </select>

                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setDownloadOpen(false)}>Cancel</Button>

                    <Button
                        variant="contained"
                        onClick={handleDownloadCSV}
                    >
                        Download
                    </Button>
                </DialogActions>
            </Dialog>
        </TableContainer>
    );
}
