import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import CommitteeLogin from "../components/IMS/CommitteeLogin";
import AddPlayer from "../components/IMS/AddPlayer";
import PlayerList from "../components/IMS/PlayerList";
import AddTeam from "../components/IMS/AddTeam"
import TeamList from "../components/IMS/TeamList";
import AssignPlayer from "../components/IMS/AssignPlayers";

function IMSAdmin() {
    const [user, setUser] = useState(null);
    const [isCommittee, setIsCommittee] = useState(false);
    // want to refresh using dep. array so components update when db changes happen and we immediately see visual changes
    const [refresh, setRefresh] = useState(false)
    function refreshData () {
        setRefresh(prev => !prev)
    }

    useEffect(() => {
            supabase.auth.onAuthStateChange((event, session) => {
                setIsCommittee(false);
                // if someone logs in store their user object in state, otherwise set null
                if (session != null && session.user != null) {
                    setUser(session.user);
                } else {
                    setUser(null);
                }
            });
    }, []);

    // need to check committee whenever logged in user changes, so have dependency array contain user
    useEffect(() => {
        if (!user) return;
        
        // ensuring real committee member 
        async function checkCommittee() {
            const { data, error } = await supabase
                .from("committee_members")
                .select("user_id")
                .eq("user_id", user.id);

            if (error) {
                console.error(error);
                setIsCommittee(false);
            // if matching record then grant access
            } else if (data.length > 0) {
                setIsCommittee(true);

            } else {
                setIsCommittee(false);
            }
        }

        checkCommittee();
    }, [user]);

    // logging out
    async function handleLogout() {
        const { error } = await supabase.auth.signOut({
            scope: "local"
        });

        if (error) {
            console.error(error);
        }
    }

    // if no one logged in display the committee login form
    if (!user) {
        return <CommitteeLogin />;
    }

    // if not commitee member but logged in return no access
    if (!isCommittee) {
        return (
            <div>
                <p>Committee access required.</p>
                <button onClick={handleLogout}>Logout</button>
            </div>
        );
    }

    return (
        <div className="imsAdmin">
            <h1>IMS Administration</h1>

            <p>Logged in as {user.email}</p>

            <button onClick={handleLogout}>
                Logout
            </button>

            <h2>Player Management</h2>
            <AddPlayer refreshData={refreshData}/>
            <PlayerList refresh={refresh} />

            <h2>Team Management</h2>
            <AddTeam refreshData={refreshData} />
            <AssignPlayer refresh = {refresh} refreshData={refreshData}/>
            <TeamList refresh ={refresh} refreshData={refreshData}  />

        </div>
    );
}

export default IMSAdmin;